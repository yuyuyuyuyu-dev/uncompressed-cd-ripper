import { openUrl } from "@tauri-apps/plugin-opener";
import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

const GITHUB_SPONSORS = "https://github.com/sponsors/yuyuyuyuyu-dev";

const BUY_ME_A_COFFEE = "https://buymeacoffee.com/yuyuyuyuyu_dev";

export function Sponsorship() {
  const { t } = useTranslation();

  return (
    <nav aria-label={t("sponsorship.label")} className="flex justify-center gap-1">
      <Button variant="ghost" size="sm" onClick={() => openUrl(GITHUB_SPONSORS)}>
        GitHub Sponsors
        <ExternalLink />
      </Button>
      <Button variant="ghost" size="sm" onClick={() => openUrl(BUY_ME_A_COFFEE)}>
        Buy Me a Coffee
        <ExternalLink />
      </Button>
    </nav>
  );
}
