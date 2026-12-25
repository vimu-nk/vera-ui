import { ChartLineUp, Keyboard, Package, SlidersHorizontal, Truck } from "@phosphor-icons/react";
import type { IconComponent } from "@vera-ui/react";
import { faces } from "@/demos/pictures";

export type PersonaId = "operator" | "analyst" | "admin" | "field" | "customer";

export type Trait = "often" | "long" | "knows" | "much" | "phone";

/** What sets people apart when they use an app. Age and hobbies don't. */
export const TRAITS: Record<Trait, string> = {
  often: "How Often",
  long: "How Long at a Time",
  knows: "Knows the App",
  much: "How Much at Once",
  phone: "On a Phone",
};

export interface Persona {
  id: PersonaId;
  /** What kind of person it is: Operator. */
  kind: string;
  name: string;
  /** The first name, for sentences. */
  first: string;
  job: string;
  icon: IconComponent;
  url: string;
  /** Who they are, in one sentence. */
  line: string;
  /** What to ask about every screen that this person sees. */
  ask: string;
  /** From 1 to 5, to compare the five, and the same in words. */
  traits: Record<Trait, readonly [level: number, words: string]>;
  picture: string;
  /** How the examples look while somebody reads as this person. */
  phone?: boolean;
  compact?: boolean;
}

/** Made-up people. Each one stands for a way of using an app and not for a job. */
export const personas: readonly Persona[] = [
  {
    id: "operator",
    kind: "Operator",
    name: "Nicole Parker",
    first: "Nicole",
    job: "Payroll Officer, Albany",
    icon: Keyboard,
    url: "/personas/operator",
    line: "Does the same work three hundred times a day, and is faster than the app.",
    ask: "Can this be done without the mouse, and without waiting?",
    picture: faces.nicole,
    traits: {
      often: [5, "All day"],
      long: [5, "Eight hours"],
      knows: [5, "Better than you do"],
      much: [5, "214 pay stubs"],
      phone: [1, "Never"],
    },
    compact: true,
  },
  {
    id: "analyst",
    kind: "Analyst",
    name: "Arthur Reed",
    first: "Arthur",
    job: "Finance Analyst, New York",
    icon: ChartLineUp,
    url: "/personas/analyst",
    line: "Looks for the one number that is wrong, and has to explain it at two o'clock.",
    ask: "Where does this number come from, and what do I compare it with?",
    picture: faces.arthur,
    traits: {
      often: [4, "Most days"],
      long: [3, "An hour"],
      knows: [4, "Very well"],
      much: [5, "40,000 rows"],
      phone: [2, "To read, now and then"],
    },
  },
  {
    id: "admin",
    kind: "Administrator",
    name: "Grace Oakley",
    first: "Grace",
    job: "HR and Systems Manager, Raleigh",
    icon: SlidersHorizontal,
    url: "/personas/administrator",
    line: "Sets things up for 214 others, and hears about it when something is wrong.",
    ask: "Whom does this change, and can I take it back?",
    picture: faces.grace,
    traits: {
      often: [2, "Twice a month"],
      long: [2, "Twenty minutes"],
      knows: [3, "What she set up herself"],
      much: [3, "A few long lists"],
      phone: [2, "To approve"],
    },
  },
  {
    id: "field",
    kind: "Field Worker",
    name: "Scott Foster",
    first: "Scott",
    job: "Driver, Providence",
    icon: Truck,
    url: "/personas/field-worker",
    line: "Has one hand, thirty seconds and a parcel under the arm.",
    ask: "Can this be done with one thumb, in the sun, without a signal?",
    picture: faces.scott,
    traits: {
      often: [5, "Forty times a day"],
      long: [1, "Thirty seconds"],
      knows: [3, "His three screens"],
      much: [1, "One stop"],
      phone: [5, "Always"],
    },
    phone: true,
  },
  {
    id: "customer",
    kind: "Customer",
    name: "Alice Whitman",
    first: "Alice",
    job: "Customer, Boston",
    icon: Package,
    url: "/personas/customer",
    line: "Comes twice a year, has never read a manual and wants to be done.",
    ask: "Would somebody who has never been here know what to do?",
    picture: faces.alice,
    traits: {
      often: [1, "Twice a year"],
      long: [1, "Five minutes"],
      knows: [1, "Not at all"],
      much: [1, "One order"],
      phone: [4, "Mostly"],
    },
    phone: true,
  },
];

export const personaOf = (id: string | null | undefined): Persona | undefined =>
  personas.find((each) => each.id === id);
