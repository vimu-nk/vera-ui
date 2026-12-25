import { StartClient } from "@tanstack/react-start/client";
import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import "@/lib/engines";
import { content } from "@/lib/content";
import { pages } from "@/lib/pages";

// The page's own text loads first. Otherwise a reader's saved look could arrive while it is still
// on its way, and React would clear the text that is already on the screen.
const path = window.location.pathname.replace(/\/$/, "");
const page = pages.find(({ url }) => url === path);
await (page && content.getPage(page.file)?.preload())?.catch(() => undefined);

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
  );
});
