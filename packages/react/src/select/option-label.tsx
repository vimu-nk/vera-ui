import type { ReactElement } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { Lozenge } from "../lozenge/lozenge";
import { Tag } from "../tag/tag";
import type { SelectOption } from "./select";

/** What an option is called: drawn as a status or a tag when it has a color. */
export function OptionName({ option }: { option: SelectOption }): ReactElement {
  const { label, icon, tone, color } = option;
  if (tone)
    return (
      <Lozenge
        tone={tone}
        icon={icon}
        {...hint(label, { whenCut: true })}
        // Gray on a dark list needs a lighter gray to look like a status.
        className={cn("self-start", tone === "neutral" && "dark:bg-lozenge-neutral-border")}
      >
        {label}
      </Lozenge>
    );
  if (color)
    return (
      <Tag size="sm" color={color} icon={icon} className="self-start">
        {label}
      </Tag>
    );
  return (
    <span className="truncate" {...hint(label, { whenCut: true })}>
      {label}
    </span>
  );
}

/** The icon beside a plain option. A colored one has its icon inside. */
export function OptionIcon({
  option,
  className,
}: {
  option: SelectOption;
  className?: string;
}): ReactElement | null {
  if (!option.icon || option.tone || option.color) return null;
  return <Icon icon={option.icon} size="sm" className={cn("shrink-0", className)} />;
}
