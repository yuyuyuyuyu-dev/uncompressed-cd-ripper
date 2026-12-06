import { getVersion } from "@tauri-apps/api/app";
import { Scale } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "./components/ui/button";
import "./features/language/i18n";
import { Licenses } from "./features/licenses/Licenses";
import { Ripper } from "./features/ripping/Ripper";
import { SelfUpdate } from "./features/self-update/SelfUpdate";
import { Sponsorship } from "./features/sponsorship/Sponsorship";
import "./index.css";

function App() {
  const [screen, setScreen] = useState<"ripping" | "licenses">("ripping");
  const [version, setVersion] = useState<string>();
  const { t } = useTranslation();

  useEffect(() => {
    getVersion().then(setVersion);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-10 flex items-center gap-2 border-b bg-background px-3 py-2">
        <div className="flex flex-1 justify-start">
          {screen === "licenses" && (
            <Button variant="outline" size="sm" onClick={() => setScreen("ripping")}>
              {t("app.back")}
            </Button>
          )}
        </div>

        <h1 className="font-semibold text-sm">Uncompressed CD Ripper</h1>

        <div className="flex-1" />
      </header>

      <main className="flex flex-1 flex-col items-center gap-4 pt-[10vh] text-center">
        <div className={screen === "ripping" ? "contents" : "hidden"}>
          <Ripper />
        </div>

        {screen === "licenses" && <Licenses />}
      </main>

      <footer className="flex items-center justify-between gap-2 px-3 pt-6 pb-2 text-muted-foreground text-xs">
        <span className="pl-2">{version}</span>

        <div className="flex items-center gap-0.5">
          {screen === "ripping" && (
            <Button
              variant="ghost"
              size="xs"
              className="text-muted-foreground"
              onClick={() => setScreen("licenses")}
            >
              <Scale aria-hidden />
              {t("app.licenses")}
            </Button>
          )}
          <Sponsorship />
        </div>
      </footer>

      <SelfUpdate />
    </div>
  );
}

export default App;
