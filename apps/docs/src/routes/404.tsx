import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "@/components/not-found";

/** Becomes `404.html`, which static hosts show for an address that doesn't exist. */
export const Route = createFileRoute("/404")({
  head: () => ({
    meta: [{ title: "Not Found · Vera UI" }, { name: "robots", content: "noindex" }],
  }),
  component: NotFound,
});
