import { Bank, Buildings, Truck, UsersThree } from "@phosphor-icons/react";
import type { SelectItems } from "@vera-ui/react";

/** Mixed-domain sample data for the form stories: HR, payroll, finance, fleet and exams. */
export const departments: SelectItems = [
  { value: "finance", label: "Finance", icon: Bank },
  { value: "people", label: "People and Culture", icon: UsersThree },
  { value: "operations", label: "Operations", icon: Truck },
  { value: "facilities", label: "Facilities", icon: Buildings },
  { value: "legal", label: "Legal", disabled: true },
];

export const bays: SelectItems = [
  {
    label: "New York Depot",
    options: [
      { value: "cmb-1", label: "Bay 1", description: "Light vehicles" },
      { value: "cmb-2", label: "Bay 2", description: "Light vehicles" },
      { value: "cmb-3", label: "Bay 3", description: "Heavy vehicles, lift" },
    ],
  },
  {
    label: "Albany Depot",
    options: [
      { value: "kdy-1", label: "Bay 1", description: "Light vehicles" },
      { value: "kdy-2", label: "Bay 2", description: "Wash bay" },
    ],
  },
];

export const people = [
  "Alice Parker",
  "Ben Oakley",
  "Charles Webb",
  "Delia Foster",
  "Eleanor Rowe",
  "Megan Kane",
  "Gabriel Shaw",
  "Hannah Seaton",
  "Isaac Johnson",
  "Jonathan Beckett",
  "Kate Irwin",
  "Leo O'Brien",
  "May Cole",
  "Nathan Bennett",
  "Olivia Brown",
  "Penny Nash",
  "Richard Ellis",
  "Sophie Lindsay",
  "Timothy Shaw",
  "Yvonne Tanner",
].map((name) => ({ value: name.toLowerCase().replace(/[^a-z]+/g, "-"), label: name }));

export const subjects = [
  { value: "math", label: "Math" },
  { value: "physics", label: "Physics" },
  { value: "chemistry", label: "Chemistry" },
  { value: "biology", label: "Biology" },
  { value: "english", label: "English Literature" },
  { value: "history", label: "History" },
  { value: "economics", label: "Economics" },
  { value: "ict", label: "Information Technology" },
];
