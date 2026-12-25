import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/home";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Vera UI: a React design system for business apps" },
      {
        name: "description",
        content:
          "An open source React design system for payroll, finance, fleets, schools and every other app that people work in all day.",
      },
    ],
  }),
  component: Home,
});
