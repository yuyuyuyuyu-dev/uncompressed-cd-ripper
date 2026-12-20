import { HeartIcon } from "@primer/octicons-react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ChevronUp, ExternalLink, Heart } from "lucide-react";
import { type ReactNode, useId } from "react";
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
import koFiLogo from "./ko-fi-logo.png";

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

      <DropdownMenuContent side="top" align="end" className="w-88">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="pb-2 font-normal leading-normal">
            {t("sponsorship.label")}
          </DropdownMenuLabel>
          <SupportLink
            icon={<img src={koFiLogo} alt="" className="size-5 shrink-0 object-contain" />}
            name="Ko-fi"
            benefit={t("sponsorship.koFiBenefit")}
            url={KO_FI}
          />
          <SupportLink
            icon={<HeartIcon className="size-5 text-[#bf3989]! dark:text-[#db61a2]!" />}
            name="GitHub Sponsors"
            benefit={t("sponsorship.gitHubSponsorsBenefit")}
            url={GITHUB_SPONSORS}
          />
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SupportLink({
  icon,
  name,
  benefit,
  url,
}: {
  icon: ReactNode;
  name: string;
  benefit: string;
  url: string;
}) {
  const nameId = useId();
  const benefitId = useId();

  return (
    <DropdownMenuItem
      aria-labelledby={nameId}
      aria-describedby={benefitId}
      className="gap-2.5"
      onClick={() => openUrl(url)}
    >
      {icon}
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
