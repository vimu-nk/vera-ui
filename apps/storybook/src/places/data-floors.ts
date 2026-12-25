import type { Floor, FloorBooking, FloorPlace } from "@vera-ui/react";
import { faces } from "../data-display/data";
import { at, TODAY } from "../planning/data";

const desk = (id: number, x: number, y: number, more: Partial<FloorPlace> = {}): FloorPlace => ({
  id: `d${id}`,
  name: `D${id}`,
  kind: "Desk",
  x,
  y,
  width: 56,
  height: 32,
  ...more,
});

/** An office floor: two rows of desks, four rooms and a quiet corner. */
export const office: Floor = {
  id: "second",
  name: "Second Floor",
  width: 960,
  height: 440,
  walls: [
    [
      [380, 438],
      [2, 438],
      [2, 2],
      [958, 2],
      [958, 438],
      [460, 438],
    ],
    [
      [2, 150],
      [150, 150],
    ],
    [
      [200, 150],
      [250, 150],
      [250, 2],
    ],
    [
      [250, 150],
      [430, 150],
      [430, 2],
    ],
    [
      [958, 170],
      [860, 170],
    ],
    [
      [800, 170],
      [700, 170],
      [700, 2],
    ],
  ],
  labels: [
    { text: "Entrance", x: 420, y: 424 },
    { text: "Kitchen", x: 565, y: 40 },
  ],
  places: [
    {
      id: "baltimore",
      name: "Baltimore",
      kind: "Meeting Room",
      seats: 8,
      x: 20,
      y: 20,
      width: 212,
      height: 112,
      note: "Screen and camera for calls",
    },
    {
      id: "albany",
      name: "Albany",
      kind: "Meeting Room",
      seats: 4,
      x: 268,
      y: 20,
      width: 144,
      height: 112,
    },
    {
      id: "ella",
      name: "Hudson",
      kind: "Meeting Room",
      seats: 12,
      x: 718,
      y: 20,
      width: 222,
      height: 132,
      note: "Can be split in two",
    },
    ...[0, 1, 2, 3, 4, 5].map((i) => desk(i + 1, 40 + i * 60, 220)),
    ...[0, 1, 2, 3, 4, 5].map((i) => desk(i + 7, 40 + i * 60, 256)),
    ...[0, 1, 2, 3, 4, 5].map((i) => desk(i + 13, 40 + i * 60, 340)),
    ...[0, 1, 2, 3, 4].map((i) => desk(i + 19, 500 + i * 60, 220)),
    ...[0, 1, 2, 3, 4].map((i) =>
      desk(i + 24, 500 + i * 60, 256, i === 4 ? { closed: "Lamp under repair" } : {}),
    ),
    ...[0, 1, 2].map((i) => desk(i + 29, 500 + i * 60, 340, { note: "Quiet corner, no calls" })),
    {
      id: "phone",
      name: "Phone Booth",
      kind: "Phone Booth",
      seats: 1,
      x: 850,
      y: 330,
      width: 88,
      height: 60,
    },
  ],
};

export const parking: Floor = {
  id: "parking",
  name: "Parking",
  width: 960,
  height: 300,
  walls: [
    [
      [2, 120],
      [2, 2],
      [958, 2],
      [958, 298],
      [2, 298],
      [2, 190],
    ],
  ],
  labels: [{ text: "Way in", x: 40, y: 155 }],
  places: Array.from({ length: 24 }, (_, i): FloorPlace => {
    const low = i >= 12;
    return {
      id: `p${i + 1}`,
      name: `P${i + 1}`,
      kind: i === 0 || i === 12 ? "Charging Space" : "Parking Space",
      x: 96 + (i % 12) * 70,
      y: low ? 200 : 26,
      width: 44,
      height: 76,
      turn: low ? -18 : 18,
    };
  }),
};

const people = [
  { name: "Nicole Parker", image: faces.nicole },
  { name: "Roger Jamieson", image: faces.roger },
  { name: "Diana Foster", image: faces.diana },
  { name: "Kevin Shaw" },
  { name: "Theresa Mason" },
  { name: "Isaac Bennett" },
];
const booking = (
  place: string,
  from: number,
  to: number,
  who: number,
  more: Partial<FloorBooking> = {},
): FloorBooking => {
  const person = people[who % people.length];
  return {
    id: `${place}-${from}`,
    place,
    start: at(TODAY, from),
    end: at(TODAY, to),
    title: person?.name ?? "",
    person,
    ...more,
  };
};

export const officeBookings: FloorBooking[] = [
  booking("baltimore", 9, 10.5, 0, { title: "Payroll Review" }),
  booking("baltimore", 13, 15, 1, { title: "Budget 2027" }),
  booking("albany", 10, 11, 3, { title: "Interview" }),
  booking("ella", 8, 17, 2, { title: "Safety Training" }),
  ...[1, 2, 5, 8, 9, 11, 14, 15, 19, 22, 24, 27].map((n, i) =>
    booking(`d${n}`, i % 3 === 0 ? 8 : 9, i % 4 === 0 ? 12 : 17, i),
  ),
  ...[3, 12, 16].map((n, i) => booking(`d${n}`, 13, 17, i + 2)),
  booking("d29", 9, 17, 0, { title: "You", mine: true, person: undefined }),
  ...[1, 3, 4, 6, 7, 10, 13, 15, 16, 19, 20].map((n, i) =>
    booking(`p${n}`, 8, i % 3 === 0 ? 13 : 18, i),
  ),
];
