import { openUrl } from "@tauri-apps/plugin-opener";
import { ChevronUp, ExternalLink, Heart } from "lucide-react";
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

const GITHUB_SPONSORS = "https://github.com/sponsors/yuyuyuyuyu-dev";

const KO_FI = "https://ko-fi.com/yuyuyuyuyu_dev";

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

      <DropdownMenuContent side="top" align="end" className="w-68">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="pb-2 font-normal leading-normal">
            {t("sponsorship.label")}
          </DropdownMenuLabel>
          <DropdownMenuItem onClick={() => openUrl(GITHUB_SPONSORS)}>
            GitHub Sponsors
            <ExternalLink aria-hidden className="ml-auto text-muted-foreground" />
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openUrl(KO_FI)}>
            Ko-fi
            <ExternalLink aria-hidden className="ml-auto text-muted-foreground" />
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
