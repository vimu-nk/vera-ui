/** A made-up logo: the Vera mark on its own ground. */
export const mark = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#294FB7"/><path d="M8 9h5l3.6 10L20 9h4.6L18.4 24h-4z" fill="#fff"/></svg>',
)}`;

export const parcel = {
  title: "Albany Branch",
  note: "Lansdowne Traders, 12 Harbor Road, New York",
  code: { kind: "gs1-128", value: "(00)395212340000048214" },
  facts: [
    { label: "Order", value: "PO-2281" },
    { label: "Weight", value: "18.4 kg" },
    { label: "Box", value: "2 of 3" },
    { label: "Service", value: "Next Day" },
    { label: "Deliver By", value: "Dec 24, 2026" },
    { label: "Contact", value: "Roger Shaw" },
  ],
} as const;

export const assets = [
  ["VW-004821", "Forklift 12", "Warehouse 2", "Mar 2, 2027"],
  ["VW-004822", "Pallet Scale", "Warehouse 2", "Jan 14, 2027"],
  ["VW-004823", "Label Printer", "Front Office", "Jun 9, 2027"],
  ["VW-004824", "Exam Laptop 07", "Room 14", "Feb 1, 2027"],
  ["VW-004825", "Projector", "Room 14", "Feb 1, 2027"],
].map(([id = "", title = "", place = "", check = ""]) => ({
  id,
  title,
  note: "Property of Vera Works",
  code: { kind: "qr" as const, value: `https://example.com/a/${id}`, text: id },
  facts: [
    { label: "Place", value: place },
    { label: "Next Check", value: check },
  ],
}));

/** An order as it stands on paper, for checking boxes against it. */
export const order = [
  {
    id: "drill",
    code: "9521234543213",
    name: "Drill Bits, 10 Pieces",
    note: "Shelf B-14",
    quantity: 4,
  },
  {
    id: "gloves",
    code: "9521234500018",
    name: "Work Gloves, Size 9",
    note: "Shelf B-02",
    quantity: 6,
  },
  {
    id: "tape",
    code: "9521234500025",
    name: "Marking Tape, Yellow",
    note: "Shelf C-07",
    quantity: 2,
  },
  { id: "scale", code: "VW-004822", name: "Pallet Scale", note: "Floor", quantity: 1 },
  { id: "lamp", code: "9521234500032", name: "Desk Lamp", note: "Shelf D-11", quantity: 1 },
  {
    id: "paper",
    code: "9521234500049",
    name: "Label Paper, 24 on A4",
    note: "Shelf A-01",
    quantity: 20,
  },
];
