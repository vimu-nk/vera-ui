import { MoonStars, Sun } from "@phosphor-icons/react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import {
  AppHeader,
  AppHeaderAction,
  AppShell,
  Button,
  CommandPalette,
  ConfirmHost,
  FormatProvider,
  LinkProvider,
  SideNavigation,
  ToastProvider,
  TooltipProvider,
} from "@vera-ui/react";
import { type ReactElement, type ReactNode, useEffect, useMemo, useState } from "react";
import { useLook } from "@/lib/look";
import { navigation } from "@/lib/pages";
import { settingsOf } from "@/lib/regions";
import { find } from "@/lib/search";
import { DocsLink, GoingContext, pathIn } from "./docs-link";
import { Logo } from "./logo";
import { LookSettings } from "./look-settings";
import { ReadAs } from "./read-as";

type Entries = Parameters<typeof find>[1];

function Search({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState<Entries>([]);
  useEffect(() => {
    if (open) void import("virtual:search").then((all) => setEntries(all.entries));
  }, [open]);
  const items = useMemo(
    () =>
      find(query, entries, (url) => {
        const [to, hash] = url.split("#");
        void navigate({ to, hash });
      }),
    [query, entries, navigate],
  );
  return (
    <CommandPalette
      items={items}
      open={open}
      onOpenChange={onOpenChange}
      onQueryChange={setQuery}
      label="Search Vera UI"
      placeholder="Search components, guides and tokens"
      emptyMessage="Nothing found. Try another word, such as button, color or date."
    />
  );
}

/** The frame around every page of the website, made of Vera's own parts. */
export function Shell({ children }: { children: ReactNode }): ReactElement {
  const path = useRouterState({ select: (state) => pathIn(state.location.pathname) });
  // A long page takes a moment to draw. The menu answers the click at once.
  const [going, setGoing] = useState<string | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the page arrived
  useEffect(() => setGoing(null), [path]);
  const { dark, change, region, units } = useLook();
  const [searching, setSearching] = useState(false);
  return (
    <GoingContext value={setGoing}>
      <LinkProvider component={DocsLink}>
        <TooltipProvider>
          <ToastProvider>
            <FormatProvider {...settingsOf(region)} units={units}>
              <AppShell
                pageKey={path || "/"}
                storageKey="vera-docs"
                header={
                  <AppHeader
                    logo={<Logo />}
                    product="Vera UI"
                    search={{
                      onOpen: () => setSearching(true),
                      placeholder: "Search Vera UI",
                      shortcut: ["mod", "k"],
                    }}
                    actions={
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          href="/resources/whats-new"
                          className="max-md:hidden"
                        >
                          What's New
                        </Button>
                        <AppHeaderAction
                          icon={dark ? Sun : MoonStars}
                          label={dark ? "Light Theme" : "Dark Theme"}
                          onClick={() => change({ theme: dark ? "light" : "dark" })}
                        />
                        <ReadAs />
                        <LookSettings />
                      </>
                    }
                  />
                }
                navigation={
                  <SideNavigation
                    title="Documentation"
                    sections={navigation}
                    current={going ?? path}
                    goToShortcuts={false}
                  />
                }
              >
                {children}
              </AppShell>
              <Search open={searching} onOpenChange={setSearching} />
              <ConfirmHost />
            </FormatProvider>
          </ToastProvider>
        </TooltipProvider>
      </LinkProvider>
    </GoingContext>
  );
}
