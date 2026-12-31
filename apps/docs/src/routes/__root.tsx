import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Broken } from "@/components/broken";
import { Shell } from "@/components/shell";
import { EARLY_SCRIPT } from "@/lib/look";
import appCss from "@/styles/app.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Vera UI" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      // The home screen of a phone needs a filled square, and rounds its corners by itself.
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
    scripts: [{ children: EARLY_SCRIPT }],
  }),
  shellComponent: Document,
  component: Frame,
  errorComponent: (props) => <Broken {...props} alone />,
});

/** One frame around every page, so the menu keeps its place. Examples on a phone have none. */
function Frame() {
  const bare = useRouterState({ select: (state) => /^\/frame\/?$/.test(state.location.pathname) });
  if (bare) return <Outlet />;
  return (
    <Shell>
      <Outlet />
    </Shell>
  );
}

function Document({ children }: { children: ReactNode }) {
  // The preview has a page of its own around the app.
  if (import.meta.env.VITE_PREVIEW) return children;
  return (
    <html lang="en-US" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
