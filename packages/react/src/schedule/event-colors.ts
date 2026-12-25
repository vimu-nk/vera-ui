import type { TagColor } from "../tag/tag";

/** How things look on every schedule: light while expected, solid once they happen. */
export const eventColors: Record<TagColor, { light: string; solid: string }> = {
  gray: {
    light: "border-event-gray-border bg-event-gray-background text-event-gray-text",
    solid: "border-event-gray-solid bg-event-gray-solid text-event-gray-solid-text",
  },
  blue: {
    light: "border-event-blue-border bg-event-blue-background text-event-blue-text",
    solid: "border-event-blue-solid bg-event-blue-solid text-event-blue-solid-text",
  },
  teal: {
    light: "border-event-teal-border bg-event-teal-background text-event-teal-text",
    solid: "border-event-teal-solid bg-event-teal-solid text-event-teal-solid-text",
  },
  green: {
    light: "border-event-green-border bg-event-green-background text-event-green-text",
    solid: "border-event-green-solid bg-event-green-solid text-event-green-solid-text",
  },
  lime: {
    light: "border-event-lime-border bg-event-lime-background text-event-lime-text",
    solid: "border-event-lime-solid bg-event-lime-solid text-event-lime-solid-text",
  },
  yellow: {
    light: "border-event-yellow-border bg-event-yellow-background text-event-yellow-text",
    solid: "border-event-yellow-solid bg-event-yellow-solid text-event-yellow-solid-text",
  },
  orange: {
    light: "border-event-orange-border bg-event-orange-background text-event-orange-text",
    solid: "border-event-orange-solid bg-event-orange-solid text-event-orange-solid-text",
  },
  red: {
    light: "border-event-red-border bg-event-red-background text-event-red-text",
    solid: "border-event-red-solid bg-event-red-solid text-event-red-solid-text",
  },
  magenta: {
    light: "border-event-magenta-border bg-event-magenta-background text-event-magenta-text",
    solid: "border-event-magenta-solid bg-event-magenta-solid text-event-magenta-solid-text",
  },
  purple: {
    light: "border-event-purple-border bg-event-purple-background text-event-purple-text",
    solid: "border-event-purple-solid bg-event-purple-solid text-event-purple-solid-text",
  },
};
