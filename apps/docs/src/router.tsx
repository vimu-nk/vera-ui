import { createRouter, type RouterHistory } from "@tanstack/react-router";
import { Broken } from "./components/broken";
import { NotFound } from "./components/not-found";
import { routeTree } from "./routeTree.gen";

export function getRouter(history?: RouterHistory) {
  return createRouter({
    routeTree,
    history,
    defaultPreload: "intent",
    // The App Shell keeps each page's place itself.
    scrollRestoration: false,
    trailingSlash: "always",
    defaultNotFoundComponent: NotFound,
    defaultErrorComponent: Broken,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
