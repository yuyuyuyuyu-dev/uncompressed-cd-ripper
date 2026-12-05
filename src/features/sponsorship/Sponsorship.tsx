import { openUrl } from "@tauri-apps/plugin-opener";
import { ExternalLink, Heart } from "lucide-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

const GITHUB_SPONSORS = "https://github.com/sponsors/yuyuyuyuyu-dev";

const BUY_ME_A_COFFEE = "https://buymeacoffee.com/yuyuyuyuyu_dev";

export function Sponsorship() {
  const labelId = useId();
  const { t } = useTranslation();

  return (
    <nav aria-labelledby={labelId} className="flex flex-col items-center gap-2">
      <p id={labelId} className="flex items-center gap-1">
        <Heart aria-hidden className="size-3.5 fill-current text-pink-500" />
        {t("sponsorship.label")}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" size="sm" onClick={() => openUrl(GITHUB_SPONSORS)}>
          GitHub Sponsors
          <ExternalLink />
        </Button>
        <Button variant="outline" size="sm" onClick={() => openUrl(BUY_ME_A_COFFEE)}>
          Buy Me a Coffee
          <ExternalLink />
        </Button>
      </div>
    </nav>
  );
}
