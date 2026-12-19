import { load } from "@tauri-apps/plugin-store";
import { DEFAULT_SECURE_READING, FEWEST_AGREEMENTS_REQUIRED, type SecureReading } from "@/bindings";

const SETTINGS = "settings.json";

const AGREEMENTS_REQUIRED = "agreements-required";

const READS_ALLOWED = "reads-allowed";

export async function savedSecureReading(): Promise<SecureReading> {
  const settings = await load(SETTINGS);

  const agreementsRequired = Math.max(
    (await settings.get<number>(AGREEMENTS_REQUIRED)) ?? DEFAULT_SECURE_READING.agreementsRequired,
    FEWEST_AGREEMENTS_REQUIRED,
  );
  const readsAllowed = Math.max(
    (await settings.get<number>(READS_ALLOWED)) ?? DEFAULT_SECURE_READING.readsAllowed,
    agreementsRequired,
  );

  return { agreementsRequired, readsAllowed };
}

export async function saveSecureReading(reading: SecureReading) {
  const settings = await load(SETTINGS);

  await settings.set(AGREEMENTS_REQUIRED, reading.agreementsRequired);
  await settings.set(READS_ALLOWED, reading.readsAllowed);
  await settings.save();
}

const SECURE_RIP = "secure-rip";

export async function savedSecureRip() {
  const settings = await load(SETTINGS);

  return (await settings.get<boolean>(SECURE_RIP)) ?? true;
}

export async function saveSecureRip(secureRip: boolean) {
  const settings = await load(SETTINGS);

  await settings.set(SECURE_RIP, secureRip);
  await settings.save();
}
