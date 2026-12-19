use serde::{Deserialize, Serialize};
use specta::Type;

use super::drive::SAMPLES_PER_SECTOR;
use super::{Disc, TrackProgress};
use crate::logging::{self, Happening, Log};

const SECTORS_BETWEEN_REPORTS: usize = 75;

pub const FEWEST_AGREEMENTS_REQUIRED: u8 = 2;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Type)]
#[serde(rename_all = "camelCase")]
pub struct SecureReading {
    pub agreements_required: u8,
    pub reads_allowed: u8,
}

impl Default for SecureReading {
    fn default() -> Self {
        Self {
            agreements_required: 3,
            reads_allowed: 10,
        }
    }
}

impl SecureReading {
    const SINGLE_READ: Self = Self {
        agreements_required: 1,
        reads_allowed: 1,
    };

    fn checked(self) -> Result<Self, String> {
        if self.agreements_required < FEWEST_AGREEMENTS_REQUIRED {
            return Err(format!(
                "a secure rip needs at least {FEWEST_AGREEMENTS_REQUIRED} reads to agree, not {}",
                self.agreements_required
            ));
        }

        if self.reads_allowed < self.agreements_required {
            return Err(format!(
                "{} reads can never agree {} times",
                self.reads_allowed, self.agreements_required
            ));
        }

        Ok(self)
    }
}

struct Candidate {
    samples: Box<[i16]>,
    agreements: u8,
}

#[derive(Default)]
struct Votes(Vec<Candidate>);

impl Votes {
    fn count(&mut self, samples: &[i16], required: u8) {
        if self.agreed(required).is_some() {
            return;
        }

        match self
            .0
            .iter_mut()
            .find(|candidate| candidate.samples.as_ref() == samples)
        {
            Some(candidate) => candidate.agreements += 1,
            None => self.0.push(Candidate {
                samples: samples.into(),
                agreements: 1,
            }),
        }
    }

    fn matches(&self) -> u8 {
        self.0
            .iter()
            .map(|candidate| candidate.agreements)
            .max()
            .unwrap_or(0)
    }

    fn agreed(&self, required: u8) -> Option<&[i16]> {
        self.0
            .iter()
            .find(|candidate| candidate.agreements >= required)
            .map(|candidate| candidate.samples.as_ref())
    }
}

pub fn samples(
    disc: &impl Disc,
    number: u8,
    offset: i32,
    secure_reading: Option<SecureReading>,
    log: &impl Log,
    mut progress: impl FnMut(TrackProgress),
) -> Result<Vec<i32>, String> {
    let reading = match secure_reading {
        Some(reading) => reading.checked()?,
        None => SecureReading::SINGLE_READ,
    };
    let required = reading.agreements_required;
    let mut sectors: Vec<Votes> = Vec::new();
    let mut matched = 0;

    for read in 1..=reading.reads_allowed {
        if read > 1 {
            logging::record(
                Happening::TrackReadAgain {
                    track: number,
                    read,
                },
                log,
            );
        }

        let mut so_far = 0;

        disc.read_track(number, offset, |samples| {
            if so_far == sectors.len() {
                sectors.push(Votes::default());
            }

            sectors[so_far].count(samples, required);
            so_far += 1;

            if so_far.is_multiple_of(SECTORS_BETWEEN_REPORTS) {
                progress(TrackProgress {
                    read,
                    sectors: so_far as u32,
                    matched,
                });
            }
        })?;

        progress(TrackProgress {
            read,
            sectors: so_far as u32,
            matched,
        });

        matched = sectors.iter().map(Votes::matches).min().unwrap_or(0);

        if sectors.iter().all(|votes| votes.agreed(required).is_some()) {
            break;
        }
    }

    settled(&sectors, number, reading)
}

fn settled(sectors: &[Votes], number: u8, reading: SecureReading) -> Result<Vec<i32>, String> {
    let mut samples = Vec::with_capacity(sectors.len() * SAMPLES_PER_SECTOR);
    let mut unreadable = 0;

    for votes in sectors {
        match votes.agreed(reading.agreements_required) {
            Some(agreed) => samples.extend(agreed.iter().copied().map(i32::from)),
            None => unreadable += 1,
        }
    }

    if unreadable > 0 {
        return Err(format!(
            "{unreadable} of the {} sectors in track {number} never came back the \
             same way {} times, over {} reads of the track",
            sectors.len(),
            reading.agreements_required,
            reading.reads_allowed
        ));
    }

    Ok(samples)
}
