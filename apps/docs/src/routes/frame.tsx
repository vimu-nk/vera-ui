import { createFileRoute } from "@tanstack/react-router";
import { FrameContent } from "@/components/frame";

export const Route = createFileRoute("/frame")({
  head: () => ({ meta: [{ title: "Example" }, { name: "robots", content: "noindex" }] }),
  component: FrameContent,
});
