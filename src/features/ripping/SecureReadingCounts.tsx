import { useEffect, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { DEFAULT_SECURE_READING, FEWEST_AGREEMENTS_REQUIRED, type SecureReading } from "@/bindings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import "../language/i18n";
import { saveSecureReading, savedSecureReading } from "./settings";

const MOST = 255;

type Props = {
  reading: SecureReading;
  onReading: (reading: SecureReading) => void;
  disabled: boolean;
};

function wholeNumberIn(typed: string) {
  const number = Number(typed);

  if (typed.trim() === "" || !Number.isInteger(number)) {
    return undefined;
  }

  return Math.min(MOST, Math.max(FEWEST_AGREEMENTS_REQUIRED, number));
}

export function SecureReadingCounts({ reading, onReading, disabled }: Props) {
  const [typedAgreements, setTypedAgreements] = useState(String(reading.agreementsRequired));
  const [typedReads, setTypedReads] = useState(String(reading.readsAllowed));
  const [shown, setShown] = useState(reading);
  const agreementsLabel = useId();
  const readsLabel = useId();
  const { t } = useTranslation();

  if (reading !== shown) {
    setShown(reading);
    setTypedAgreements(String(reading.agreementsRequired));
    setTypedReads(String(reading.readsAllowed));
  }

  useEffect(() => {
    savedSecureReading().then(onReading);
  }, [onReading]);

  const settle = (chosen: SecureReading) => {
    setTypedAgreements(String(chosen.agreementsRequired));
    setTypedReads(String(chosen.readsAllowed));

    if (
      chosen.agreementsRequired === reading.agreementsRequired &&
      chosen.readsAllowed === reading.readsAllowed
    ) {
      return;
    }

    onReading(chosen);
    saveSecureReading(chosen);
  };

  const settleAgreements = () => {
    const agreementsRequired = wholeNumberIn(typedAgreements) ?? reading.agreementsRequired;

    settle({
      agreementsRequired,
      readsAllowed: Math.max(reading.readsAllowed, agreementsRequired),
    });
  };

  const settleReads = () => {
    const typed = wholeNumberIn(typedReads) ?? reading.readsAllowed;

    settle({
      agreementsRequired: reading.agreementsRequired,
      readsAllowed: Math.max(typed, reading.agreementsRequired),
    });
  };

  const showingDefaults =
    typedAgreements === String(DEFAULT_SECURE_READING.agreementsRequired) &&
    typedReads === String(DEFAULT_SECURE_READING.readsAllowed);

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <div className="flex items-center gap-2">
        <label className="text-sm" htmlFor={agreementsLabel}>
          {t("ripping.agreementsRequired")}
        </label>
        <Input
          id={agreementsLabel}
          className="w-20"
          type="number"
          inputMode="numeric"
          min={FEWEST_AGREEMENTS_REQUIRED}
          max={MOST}
          value={typedAgreements}
          onChange={(event) => setTypedAgreements(event.target.value)}
          onBlur={settleAgreements}
          disabled={disabled}
        />
      </div>

      <div className="flex items-center gap-2">
        <label className="text-sm" htmlFor={readsLabel}>
          {t("ripping.readsAllowed")}
        </label>
        <Input
          id={readsLabel}
          className="w-20"
          type="number"
          inputMode="numeric"
          min={reading.agreementsRequired}
          max={MOST}
          value={typedReads}
          onChange={(event) => setTypedReads(event.target.value)}
          onBlur={settleReads}
          disabled={disabled}
        />
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={() => settle(DEFAULT_SECURE_READING)}
        disabled={disabled || showingDefaults}
      >
        {t("ripping.resetSecureReading")}
      </Button>
    </div>
  );
}
