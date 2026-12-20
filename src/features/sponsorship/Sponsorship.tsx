import { openUrl } from "@tauri-apps/plugin-opener";
import { ChevronUp, ExternalLink, Heart } from "lucide-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const KO_FI = "https://ko-fi.com/yuyuyuyuyu_dev";

const GITHUB_SPONSORS = "https://github.com/sponsors/yuyuyuyuyu-dev";

export function Sponsorship() {
  const { t } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="xs" className="text-muted-foreground" />}
      >
        <Heart aria-hidden />
        {t("sponsorship.menu")}
        <ChevronUp aria-hidden />
      </DropdownMenuTrigger>

      <DropdownMenuContent side="top" align="end" className="w-80">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="pb-2 font-normal leading-normal">
            {t("sponsorship.label")}
          </DropdownMenuLabel>
          <SupportLink name="Ko-fi" benefit={t("sponsorship.koFiBenefit")} url={KO_FI} />
          <SupportLink
            name="GitHub Sponsors"
            benefit={t("sponsorship.gitHubSponsorsBenefit")}
            url={GITHUB_SPONSORS}
          />
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SupportLink({ name, benefit, url }: { name: string; benefit: string; url: string }) {
  const nameId = useId();
  const benefitId = useId();

  return (
    <DropdownMenuItem
      aria-labelledby={nameId}
      aria-describedby={benefitId}
      onClick={() => openUrl(url)}
    >
      <span className="flex flex-col">
        <span id={nameId}>{name}</span>
        <span id={benefitId} className="text-muted-foreground text-xs">
          {benefit}
        </span>
      </span>
      <ExternalLink aria-hidden className="ml-auto text-muted-foreground" />
    </DropdownMenuItem>
  );
}
