import { pages } from "virtual:site";
import {
  Boat,
  Books,
  Browser,
  Browsers,
  Cards,
  ChartBar,
  ChatCenteredText,
  CursorClick,
  FilmStrip,
  FlagPennant,
  Kanban,
  Layout,
  MapTrifold,
  PencilLine,
  Phone,
  PuzzlePiece,
  QrCode,
  Signature,
  Signpost,
  Swatches,
  Table,
  TextAa,
  Textbox,
  UsersThree,
} from "@phosphor-icons/react";
import type { IconComponent, NavItem, NavSection } from "@vera-ui/react";

export { pages };
export type Page = (typeof pages)[number];

const GROUP_ICONS: Record<string, IconComponent> = {
  Actions: CursorClick,
  Forms: Textbox,
  Feedback: ChatCenteredText,
  Overlays: Browsers,
  Navigation: Signpost,
  "Data Display": Cards,
  Tables: Table,
  Charts: ChartBar,
  Layout,
  Planning: Kanban,
  Maps: MapTrifold,
  Barcodes: QrCode,
  Signatures: Signature,
  "Text Editor": TextAa,
  "Phone Numbers": Phone,
  Animation: FilmStrip,
  Shipping: Boat,
};
const GROUPS = [
  "Actions",
  "Forms",
  "Feedback",
  "Overlays",
  "Navigation",
  "Data Display",
  "Tables",
  "Charts",
  "Layout",
  "Planning",
];
/** Each of these is a package of its own. */
const ADD_ONS = [
  "Maps",
  "Barcodes",
  "Signatures",
  "Text Editor",
  "Phone Numbers",
  "Animation",
  "Shipping",
];

const overview = (url: string) => pages.find((page) => page.overview && page.url === url)?.url;
const inside = (section: string) =>
  pages.filter((page) => !page.overview && page.url.startsWith(`/${section}/`));
const toItem = (page: Page): NavItem => ({ id: page.url, label: page.title, href: page.url });

/** A group of components with its overview and its pages. */
const toGroup = (group: string): NavItem => {
  const url = `/components/${group.toLowerCase().replaceAll(" ", "-")}`;
  return {
    id: url,
    href: overview(url),
    label: group,
    icon: GROUP_ICONS[group],
    items: inside("components")
      .filter((page) => page.group === group)
      .map(toItem),
  };
};

export const navigation: NavSection[] = [
  {
    id: "learn",
    items: [
      {
        id: "/get-started",
        href: overview("/get-started"),
        label: "Get Started",
        icon: FlagPennant,
        defaultOpen: true,
        items: inside("get-started").map(toItem),
      },
      {
        id: "/foundations",
        href: overview("/foundations"),
        label: "Foundations",
        icon: Swatches,
        items: inside("foundations").map(toItem),
      },
      {
        id: "/personas",
        href: overview("/personas"),
        label: "Personas",
        icon: UsersThree,
        items: inside("personas").map(toItem),
      },
      {
        id: "/patterns",
        href: overview("/patterns"),
        label: "Patterns",
        icon: PuzzlePiece,
        items: inside("patterns").map(toItem),
      },
      {
        id: "/writing",
        href: overview("/writing"),
        label: "Writing",
        icon: PencilLine,
        items: inside("writing").map(toItem),
      },
      {
        id: "/examples",
        href: overview("/examples"),
        label: "Examples",
        icon: Browser,
        items: inside("examples").map(toItem),
      },
    ],
  },
  {
    id: "components",
    label: "Components",
    items: GROUPS.map(toGroup),
  },
  {
    id: "add-ons",
    label: "Add-On Packages",
    items: ADD_ONS.map(toGroup),
  },
  {
    id: "end",
    items: [
      {
        id: "/resources",
        href: overview("/resources"),
        label: "Resources",
        icon: Books,
        items: inside("resources").map(toItem),
      },
    ],
  },
];

/** Every page in the order of the navigation, for Previous and Next. */
export const inOrder: Page[] = navigation
  .flatMap((section) => section.items)
  .flatMap((item) => [item, ...(item.items ?? [])])
  .flatMap(({ id }) => pages.find((page) => page.url === id) ?? []);

/** The pages under an overview page. */
export const pagesUnder = (url: string): Page[] =>
  (
    navigation.flatMap((section) => section.items).find((item) => item.id === url)?.items ?? []
  ).flatMap(({ id }) => pages.find((page) => page.url === id) ?? []);

export const sectionOf = (page: Page): string => {
  if (page.overview) return page.group ? "Components" : "";
  return (
    page.group ??
    navigation
      .flatMap((section) => section.items)
      .find((item) => item.items?.some(({ id }) => id === page.url))?.label ??
    ""
  );
};
