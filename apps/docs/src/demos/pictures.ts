// Drawn stand-ins for photos, so the examples load nothing from the internet.

const svg = (body: string, width = 1200, height = 800) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`,
  )}`;

const van = (sky: string, floor: string, body: string, shade: string, extra = "") =>
  svg(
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

export const vans = {
  white: van("#33475b", "#22303d", "#e8edf2", "#b9c4cf"),
  dent: van(
    "#3d3a4f",
    "#2a2838",
    "#e8edf2",
    "#b9c4cf",
    `<g fill="none" stroke="#5c6a78" stroke-width="6"><path d="M430 400q46-34 96 0t92 6"/><path d="M446 424q40-20 80 2"/></g><circle cx="520" cy="410" r="110" fill="none" stroke="#ff8b6a" stroke-width="7"/>`,
  ),
  blue: van("#2e4a4a", "#1e3232", "#3f7fd1", "#2b5fa6"),
  red: van("#161d29", "#0f141c", "#c9553f", "#97402f"),
  cream: van("#8fb4cf", "#6d7f70", "#f4f1e6", "#cfc8b2"),
};

const room = (wall: string, table: string, chair: string) => {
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
};

export const rooms = {
  one: room("#35506e", "#d8b184", "#7d97b3"),
  two: room("#2f5a55", "#c79b6c", "#82aba5"),
  board: room("#4a3f5e", "#b98a5e", "#9789b3"),
};

const face = (background: string, skin: string, hair: string, shirt: string, extra = "") =>
  svg(
    `<rect width="200" height="200" fill="${background}"/><path d="M28 200q6-62 72-62t72 62z" fill="${shirt}"/><rect x="84" y="112" width="32" height="42" rx="14" fill="${skin}"/><ellipse cx="100" cy="86" rx="38" ry="44" fill="${skin}"/><path d="M58 88q-4-56 42-56t42 56q-8-30-30-34-34 16-54 34z" fill="${hair}"/>${extra}`,
    200,
    200,
  );

/** Longer hair, down both sides. */
const long = (hair: string) =>
  `<path d="M60 74q-14 30-8 74 14 6 22-6-14-30-8-66zM140 74q14 30 8 74-14 6-22-6 14-30 8-66z" fill="${hair}"/>`;

export const faces = {
  nicole: face("#c9ddfb", "#e0b08e", "#5a3a24", "#1f4fae", long("#5a3a24")),
  tom: face("#d6ead9", "#d8a27c", "#2a211c", "#2f6b4f"),
  grace: face("#f6dccb", "#8d5a3b", "#17120f", "#a14a2a", long("#17120f")),
  arthur: face(
    "#e6dcf5",
    "#ecc3a4",
    "#8a8f98",
    "#4a3f6e",
    `<g fill="none" stroke="#2a211c" stroke-width="4"><circle cx="85" cy="90" r="12"/><circle cx="115" cy="90" r="12"/><path d="M97 90h6"/></g>`,
  ),
  scott: face(
    "#cfe6e6",
    "#d8a27c",
    "#6b4a2f",
    "#e07b2c",
    `<path d="M56 72q0-46 44-46t44 46z" fill="#23415f"/><path d="M96 66h62q8 0 8 9H96z" fill="#1a3148"/>`,
  ),
  alice: face("#f7e6b8", "#f0cdb2", "#b5532a", "#2e7d6b", long("#b5532a")),
};
