import { Kbd } from "@vera-ui/react";

const shortcuts = [
  { does: "Save Changes", keys: ["mod", "s"] },
  { does: "Redo", keys: ["mod", "shift", "z"] },
  { does: "Next Pay Stub", keys: ["down"] },
  { does: "Close Panel", keys: ["escape"] },
];

export default function Example() {
  return (
    <dl className="grid grid-cols-[1fr_auto] items-center gap-x-10 gap-y-2 type-body-01">
      {shortcuts.map(({ does, keys }) => (
        <div key={does} className="contents">
          <dt>{does}</dt>
          <dd>
            <Kbd keys={keys} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
