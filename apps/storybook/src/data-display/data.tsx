import type { ViewerImage } from "@vera-ui/react";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Stories count from now, so "3 hr ago" always reads right. */
export const NOW = Date.now();
export const ago = (days: number, hours = 0, minutes = 0) =>
  new Date(NOW - days * DAY - hours * HOUR - minutes * MINUTE);
export const ahead = (days: number, hours = 0) => new Date(NOW + days * DAY + hours * HOUR);

const svg = (body: string, width = 1200, height = 800) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`,
  )}`;

/** A drawn stand-in for a photo of a van in a bay: four angles of light, one dent. */
function van(sky: string, floor: string, body: string, shade: string, extra = "") {
  return svg(
    `<rect width="1200" height="800" fill="${sky}"/>` +
      `<g fill="#fff" opacity=".07"><rect x="90" width="150" height="560"/><rect x="420" width="150" height="560"/><rect x="750" width="150" height="560"/></g>` +
      `<rect y="560" width="1200" height="240" fill="${floor}"/>` +
      `<path d="M120 700h960" stroke="#f2c14b" stroke-width="10" stroke-dasharray="70 46"/>` +
      `<ellipse cx="610" cy="640" rx="430" ry="26" fill="#000" opacity=".28"/>` +
      `<path d="M210 300q0-46 46-46h470q30 0 48 24l96 128 96 30q34 12 34 48v106q0 24-24 24H234q-24 0-24-24z" fill="${body}"/>` +
      `<path d="M210 500h790v90q0 24-24 24H234q-24 0-24-24z" fill="${shade}"/>` +
      `<path d="M700 296h24q18 0 30 16l70 94H700z" fill="#1c2836"/><path d="M718 312h8q12 0 20 12l20 28h-48z" fill="#4c6479"/>` +
      `<rect x="250" y="300" width="400" height="8" rx="4" fill="#fff" opacity=".35"/>` +
      `<g><circle cx="370" cy="614" r="62" fill="#161c24"/><circle cx="370" cy="614" r="30" fill="#aab4bf"/><circle cx="850" cy="614" r="62" fill="#161c24"/><circle cx="850" cy="614" r="30" fill="#aab4bf"/></g>` +
      `<rect x="960" y="474" width="34" height="20" rx="6" fill="#ffe7a3"/>${extra}`,
  );
}

export const vehiclePhotos: ViewerImage[] = [
  {
    id: "front",
    src: van("#33475b", "#22303d", "#e8edf2", "#b9c4cf"),
    alt: "White van PEN-9670 from the right side in Bay 3",
    name: "PEN-9670 Right Side.jpg",
    description: "Roger Bennett, today at 8:12 AM",
  },
  {
    id: "dent",
    src: van(
      "#3d3a4f",
      "#2a2838",
      "#e8edf2",
      "#b9c4cf",
      `<g fill="none" stroke="#5c6a78" stroke-width="6"><path d="M430 400q46-34 96 0t92 6"/><path d="M446 424q40-20 80 2"/></g><circle cx="520" cy="410" r="110" fill="none" stroke="#ff8b6a" stroke-width="7"/>`,
    ),
    alt: "Dent on the side panel, circled",
    name: "PEN-9670 Dent.jpg",
    description: "Roger Bennett, today at 8:14 AM",
  },
  {
    id: "blue",
    src: van("#2e4a4a", "#1e3232", "#3f7fd1", "#2b5fa6"),
    alt: "Blue van OSM-9423 in Bay 4",
    name: "OSM-9423 Right Side.jpg",
    description: "Isabel Shaw, yesterday at 4:40 PM",
  },
  {
    id: "night",
    src: van("#161d29", "#0f141c", "#c9553f", "#97402f"),
    alt: "Red van WCS-6022 parked at night",
    name: "WCS-6022 Night.jpg",
    description: "Isabel Shaw, yesterday at 9:05 PM",
  },
  {
    id: "yard",
    src: van("#8fb4cf", "#6d7f70", "#f4f1e6", "#cfc8b2"),
    alt: "Cream van JOC-5325 in the yard",
    name: "JOC-5325 Yard.jpg",
    description: "Diana Foster, December 12",
  },
];

/** Meeting rooms, drawn. */
export function room(wall: string, table: string, chair: string) {
  const chairs = [200, 400, 600, 800, 1000]
    .map(
      (x) =>
        `<rect x="${x - 50}" y="520" width="100" height="130" rx="22" fill="${chair}"/><rect x="${x - 8}" y="650" width="16" height="70" fill="#1c2530"/>`,
    )
    .join("");
  return svg(
    `<rect width="1200" height="800" fill="${wall}"/><rect y="640" width="1200" height="160" fill="#000" opacity=".18"/>` +
      `<rect x="330" y="120" width="540" height="270" rx="10" fill="#141b24"/><path d="M380 330l90-70 80 40 110-110 90 60 70-50" fill="none" stroke="#6aa5ff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<g fill="#ffe9b8"><rect x="150" width="8" height="90"/><path d="M110 90h88l22 46H88z"/><rect x="1042" width="8" height="90"/><path d="M1002 90h88l22 46H980z"/></g>` +
      `${chairs}<rect x="90" y="470" width="1020" height="62" rx="16" fill="${table}"/>`,
  );
}

/** A drawn portrait, to show pictures in avatars. */
export function portrait(background: string, skin: string, hair: string, shirt: string) {
  return svg(
    `<rect width="200" height="200" fill="${background}"/><path d="M28 200q6-62 72-62t72 62z" fill="${shirt}"/><rect x="84" y="112" width="32" height="42" rx="14" fill="${skin}"/><ellipse cx="100" cy="86" rx="38" ry="44" fill="${skin}"/><path d="M58 88q-4-56 42-56t42 56q-8-30-30-34-34 16-54 34z" fill="${hair}"/>`,
    200,
    200,
  );
}

export const faces = {
  nicole: portrait("#c9ddfb", "#a8714c", "#1e1a1d", "#1f4fae"),
  roger: portrait("#d6ead9", "#8d5a3b", "#17120f", "#2f6b4f"),
  diana: portrait("#f6dccb", "#b98260", "#3a1f16", "#a14a2a"),
};

export const team = [
  { name: "Nicole Parker", image: faces.nicole, description: "Payroll Manager" },
  { name: "Roger Bennett", image: faces.roger, description: "Driver" },
  { name: "Diana Foster", image: faces.diana, description: "Accountant" },
  { name: "Isabel Shaw", description: "Store Keeper" },
  { name: "Theresa Johnson", description: "Recruiter" },
  { name: "Kevin Mason", description: "Line Manager" },
  { name: "Alice Whitman", description: "HR Partner" },
];
