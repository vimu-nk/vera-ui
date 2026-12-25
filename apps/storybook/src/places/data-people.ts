import type { OrgPerson } from "@vera-ui/react";
import { faces } from "../data-display/data";

const person = (
  id: string,
  name: string | undefined,
  role: string,
  manager?: string,
  more: Partial<OrgPerson> = {},
): OrgPerson => ({ id, name, role, manager, ...more });

/** A company of about sixty people, with vacancies and people who report to two managers. */
export const company: OrgPerson[] = [
  person("ceo", "Nicole Parker", "Managing Director", undefined, {
    image: faces.nicole,
    note: "New York, since 2014",
  }),
  person("cfo", "Roger Jamieson", "Finance Director", "ceo", { image: faces.roger }),
  person("coo", "Diana Foster", "Operations Director", "ceo", { image: faces.diana }),
  person("cpo", "Harvey Weatherby", "People Director", "ceo"),
  person("cto", "Kevin Shaw", "Technology Director", "ceo"),
  person("pay", "Theresa Mason", "Payroll Manager", "cfo"),
  person("acc", "Amber Goodwin", "Accounts Manager", "cfo"),
  person("aud", undefined, "Internal Auditor", "cfo", { note: "Open since October" }),
  ...["Isaac Bennett", "Cheryl Dixon", "Lawrence Palmer"].map((name, i) =>
    person(`pay-${i}`, name, "Payroll Officer", "pay"),
  ),
  person("pay-3", undefined, "Payroll Officer", "pay", { note: "Interviews this week" }),
  ...[
    "Sandra Rutherford",
    "Preston Kingsley",
    "Nadine Allen",
    "Martin Cooper",
    "Isabel Sinclair",
  ].map((name, i) => person(`acc-${i}`, name, "Accountant", "acc")),
  person("shop", "Ross St John", "Workshop Manager", "coo"),
  person("fleet", "Annabel Wickham", "Fleet Manager", "coo"),
  person("site", "Gavin Abernathy", "Sites and Buildings Manager", "coo"),
  ...[
    "Samuel Kingsley",
    "Nathan Preston",
    "Aidan Grantham",
    "Dennis Rawlings",
    "Oscar Chandler",
    "Malcolm Kirkpatrick",
    "Karl Adams",
    "Sean Shelton",
    "Andrew Bennett",
    "Peter Norton",
  ].map((name, i) => person(`shop-${i}`, name, i < 2 ? "Senior Technician" : "Technician", "shop")),
  person("shop-10", undefined, "Technician", "shop"),
  ...["James Harris", "Tessa Kendall", "Bradley Fleming", "Sabrina Norris"].map((name, i) =>
    person(`fleet-${i}`, name, "Fleet Planner", "fleet"),
  ),
  ...["Vincent Lockwood", "Olive Kirby"].map((name, i) =>
    person(`site-${i}`, name, "Site Coordinator", "site"),
  ),
  person("hire", "Yvette Irving", "Hiring Lead", "cpo"),
  person("learn", "Charlotte Parker", "Training Lead", "cpo"),
  person("data", "Simon Thornton", "Data Lead", "cto", {
    alsoReportsTo: ["cfo"],
    note: "Half of the week on finance reports",
  }),
  person("app", "Hilary Jefferson", "Software Lead", "cto"),
  ...["Raymond Saunders", "Miriam Foster", "Alan Dawson"].map((name, i) =>
    person(`app-${i}`, name, "Developer", "app"),
  ),
  ...["Timothy Lambert", "Dorothy Andrews"].map((name, i) =>
    person(`data-${i}`, name, "Data Analyst", "data"),
  ),
];
