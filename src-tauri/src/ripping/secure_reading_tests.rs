use std::cell::{Cell, RefCell};
use std::path::Path;

use super::*;

const SECTORS: usize = 3;

fn reading(sample: i16) -> Vec<i16> {
    vec![sample; SECTORS * drive::SAMPLES_PER_SECTOR]
}

struct FakeDisc {
    readings: Vec<Vec<i16>>,
    reads: Cell<usize>,
}

impl FakeDisc {
    fn holding(readings: Vec<Vec<i16>>) -> Self {
        Self {
            readings,
            reads: Cell::new(0),
        }
    }
}

impl Disc for FakeDisc {
    fn reported_tracks(&self) -> Result<Vec<ReportedTrack>, String> {
        Ok(vec![ReportedTrack {
            number: 1,
            audio: true,
            first: 0,
            last: SECTORS as i32 - 1,
        }])
    }

    fn read_track<R: FnMut(&[i16])>(
        &self,
        _number: u8,
        _offset: i32,
        mut receive: R,
    ) -> Result<(), String> {
        let read = self.reads.get();
        self.reads.set(read + 1);

        let reading = self
            .readings
            .get(read)
            .ok_or_else(|| format!("the fake disc has only {} readings", self.readings.len()))?;

        for sector in reading.chunks(drive::SAMPLES_PER_SECTOR) {
            receive(sector);
        }

        Ok(())
    }
}

#[derive(Default)]
struct FakeEncoder {
    written: RefCell<Option<Vec<i32>>>,
}

impl Encoder for FakeEncoder {
    fn write(
        &self,
        samples: &[i32],
        _destination: &Path,
        _number: u8,
        _tags: Option<&TrackTags>,
    ) -> Result<(), String> {
        self.written.replace(Some(samples.to_vec()));

        Ok(())
    }
}

fn rip_with(
    disc: &FakeDisc,
    encoder: &FakeEncoder,
    reading: Option<SecureReading>,
) -> Result<Ripped, String> {
    rip(
        disc,
        1,
        Path::new("wherever"),
        None,
        0,
        reading,
        encoder,
        &crate::logging::Logger,
        |_| {},
    )
}

#[test]
fn should_write_the_samples_as_soon_as_the_chosen_number_of_reads_agree() {
    // Arrange
    let agreed = reading(1000);
    let disc = FakeDisc::holding(vec![
        reading(-1),
        agreed.clone(),
        agreed.clone(),
        reading(-2),
    ]);
    let encoder = FakeEncoder::default();

    // Act
    rip_with(
        &disc,
        &encoder,
        Some(SecureReading {
            agreements_required: 2,
            reads_allowed: 10,
        }),
    )
    .expect("the fake disc answers");

    // Assert
    assert_eq!(disc.reads.get(), 3);
    assert_eq!(
        encoder.written.into_inner(),
        Some(agreed.iter().copied().map(i32::from).collect())
    );
}

#[test]
fn should_give_up_after_the_chosen_number_of_reads() {
    // Arrange
    let disc = FakeDisc::holding((0..10).map(reading).collect());
    let encoder = FakeEncoder::default();

    // Act
    let ripped = rip_with(
        &disc,
        &encoder,
        Some(SecureReading {
            agreements_required: 2,
            reads_allowed: 4,
        }),
    );

    // Assert
    assert!(
        ripped.is_err(),
        "the track was written although no reads agreed"
    );
    assert_eq!(disc.reads.get(), 4);
    assert_eq!(encoder.written.into_inner(), None);
}

#[test]
fn should_refuse_to_read_when_fewer_reads_are_allowed_than_have_to_agree() {
    // Arrange
    let disc = FakeDisc::holding(vec![reading(0); 10]);
    let encoder = FakeEncoder::default();

    // Act
    let ripped = rip_with(
        &disc,
        &encoder,
        Some(SecureReading {
            agreements_required: 5,
            reads_allowed: 4,
        }),
    );

    // Assert
    assert!(ripped.is_err());
    assert_eq!(disc.reads.get(), 0);
}

#[test]
fn should_refuse_to_read_when_only_one_read_has_to_agree() {
    // Arrange
    let disc = FakeDisc::holding(vec![reading(0); 10]);
    let encoder = FakeEncoder::default();

    // Act
    let ripped = rip_with(
        &disc,
        &encoder,
        Some(SecureReading {
            agreements_required: 1,
            reads_allowed: 4,
        }),
    );

    // Assert
    assert!(ripped.is_err());
    assert_eq!(disc.reads.get(), 0);
}

#[test]
fn should_write_the_first_read_when_secure_reading_is_off() {
    // Arrange
    let first = reading(1000);
    let disc = FakeDisc::holding(vec![first.clone(), reading(-1), reading(-2)]);
    let encoder = FakeEncoder::default();

    // Act
    rip_with(&disc, &encoder, None).expect("the fake disc answers");

    // Assert
    assert_eq!(disc.reads.get(), 1);
    assert_eq!(
        encoder.written.into_inner(),
        Some(first.iter().copied().map(i32::from).collect())
    );
}
