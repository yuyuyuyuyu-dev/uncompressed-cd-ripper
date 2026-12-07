import { useEffect, useId } from "react";
import { useTranslation } from "react-i18next";
import type { SecureReading } from "@/bindings";
import { Switch } from "@/components/ui/switch";
import "../language/i18n";
import { SecureReadingCounts } from "./SecureReadingCounts";
import { saveSecureRip, savedSecureRip } from "./settings";

type Props = {
  on: boolean;
  onOn: (on: boolean) => void;
  reading: SecureReading;
  onReading: (reading: SecureReading) => void;
  disabled: boolean;
};

export function SecureRip({ on, onOn, reading, onReading, disabled }: Props) {
  const label = useId();
  const explanation = useId();
  const { t } = useTranslation();

  useEffect(() => {
    savedSecureRip().then(onOn);
  }, [onOn]);

  const turn = (wanted: boolean) => {
    onOn(wanted);
    saveSecureRip(wanted);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <Switch
          id={label}
          aria-describedby={explanation}
          checked={on}
          onCheckedChange={turn}
          disabled={disabled}
        />
        <label className="text-sm" htmlFor={label}>
          {t("ripping.secureRip.label")}
        </label>
      </div>

      <p id={explanation} className="text-muted-foreground text-sm whitespace-pre-line">
        {t("ripping.secureRip.explanation")}
      </p>

      {on && <SecureReadingCounts reading={reading} onReading={onReading} disabled={disabled} />}
    </div>
  );
}
