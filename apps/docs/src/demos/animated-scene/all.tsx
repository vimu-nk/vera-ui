import { AnimatedScene, type SceneName } from "@vera-ui/rive/scenes";

const scenes: { name: SceneName; words: string }[] = [
  { name: "all-done", words: "The last task is done" },
  { name: "nothing-here", words: "A search found nothing" },
  { name: "no-connection", words: "The internet is gone" },
  { name: "scan", words: "Before the first scan" },
  { name: "sign", words: "A document waits for a signature" },
  { name: "upload", words: "A place to drop files" },
];

export default function Example() {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-8 p-0 sm:grid-cols-3">
      {scenes.map(({ name, words }) => (
        <li key={name} className="flex flex-col items-center gap-2 text-center">
          <AnimatedScene name={name} />
          <code className="type-code-01 text-text-primary">{name}</code>
          <span className="type-helper-01 text-text-secondary">{words}</span>
        </li>
      ))}
    </ul>
  );
}
