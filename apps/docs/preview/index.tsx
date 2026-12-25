import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { createRoot } from "react-dom/client";
import "@/lib/engines";
import { pages } from "@/lib/pages";
import { getRouter } from "@/router";
import "@/styles/app.css";

// The preview is one file inside a frame that keeps the address bar for itself. So the router keeps
// the page in memory, and `#components-button` stands for /components/button in a link.
const nameOf = (path: string) =>
  (path.split(/[?#]/)[0] ?? "").replace(/^\/|\/$/g, "").replace(/\//g, "-");
const pathOf = (hash: string) => {
  const name = hash.replace(/^#/, "");
  return name ? pages.find(({ url }) => nameOf(url) === name)?.url : "/";
};

const history = createMemoryHistory({ initialEntries: [pathOf(window.location.hash) ?? "/"] });
history.createHref = (path) => `#${nameOf(path)}`;
const router = getRouter(history);

router.subscribe("onResolved", ({ toLocation }) => {
  const name = nameOf(toLocation.pathname);
  document.title = `${pages.find(({ url }) => nameOf(url) === name)?.title ?? "Home"} · Vera UI Documentation`;
});

const goTo = (path: string) => {
  if (nameOf(path) !== nameOf(router.latestLocation.pathname)) void router.navigate({ to: path });
};

// The page never writes its own name in the address: the frame's owner answers every change, and a
// late answer took people back to the page they had just left. A new name from outside still counts.
let heard = window.location.hash;
window.addEventListener("hashchange", () => {
  const { hash } = window.location;
  if (hash === heard) return;
  heard = hash;
  // Any other name is a heading on the page, and the browser goes there by itself.
  const path = hash.length > 1 ? pathOf(hash) : undefined;
  if (path) goTo(path);
});

// The frame's owner also listens to clicks on links, and may stop one before the router sees it.
// A link to a page always works, whatever happened to its click on the way.
window.addEventListener(
  "click",
  (event) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.composedPath().find((part) => part instanceof HTMLAnchorElement);
    const href = link?.getAttribute("href");
    if (!link || link.target === "_blank" || !href?.startsWith("#")) return;
    const path = pathOf(href);
    if (path) setTimeout(() => goTo(path));
  },
  true,
);

const root = document.getElementById("root");
if (root) createRoot(root).render(<RouterProvider router={router} />);
