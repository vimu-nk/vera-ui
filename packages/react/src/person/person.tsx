import { User } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { Avatar, type AvatarProps, type AvatarSize } from "../avatar/avatar";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { NavAnchor } from "../lib/nav-link";
import { useWords } from "../lib/use-words";
import { PreviewCard } from "../preview-card/preview-card";
import { personWords } from "./words";

export interface PersonProps
  extends Pick<AvatarProps, "image" | "kind" | "icon" | "presence" | "accent"> {
  /** Their name as they write it. Nothing shows Unassigned. */
  name: string | null | undefined;
  /** Role, team or email, under the name. */
  description?: ReactNode;
  /** Makes the name a link to their page. */
  href?: string;
  /** With `href`, a summary shown in a Preview Card when people point at the name. */
  preview?: ReactNode;
  /** sm for table cells, md for lists, lg for the top of a page. @default "md" */
  size?: "sm" | "md" | "lg";
  /** Words when there is no one. @default "Unassigned" */
  emptyLabel?: string;
  className?: string;
}

const NAME = {
  sm: "type-body-compact-01",
  md: "type-body-compact-01 font-medium",
  lg: "type-heading-02",
};

/**
 * A person as they appear everywhere: avatar, name and role in one line. For assignees,
 * authors and table cells. Also works for a team or company with `kind="thing"`.
 */
export function Person({
  name,
  description,
  href,
  preview,
  size = "md",
  emptyLabel,
  className,
  ...avatar
}: PersonProps): ReactElement {
  const words = useWords("person", personWords);
  const avatarSize: AvatarSize =
    size === "lg" ? "xl" : size === "sm" ? "sm" : description ? "lg" : "md";
  if (!name) {
    const px = { sm: "size-avatar-sm", md: "size-avatar-md", lg: "size-avatar-xl" }[size];
    return (
      <span
        className={cn("inline-flex min-w-0 max-w-full items-center gap-2 align-middle", className)}
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex shrink-0 items-center justify-center rounded-avatar border border-dashed border-avatar-empty-border text-avatar-empty-icon",
            px,
          )}
        >
          <Icon icon={User} size={size === "lg" ? "md" : 12} />
        </span>
        <span className={cn("truncate", NAME[size], "font-normal text-avatar-name-empty")}>
          {emptyLabel ?? words.unassigned}
        </span>
      </span>
    );
  }
  const look = cn("truncate text-avatar-name", NAME[size]);
  const link = href && (
    <NavAnchor
      href={href}
      className={cn(
        look,
        "rounded-[2px] underline-offset-[0.2em] hover:underline",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
      )}
    >
      {name}
    </NavAnchor>
  );
  return (
    <span
      className={cn(
        "inline-flex min-w-0 max-w-full items-center align-middle",
        size === "lg" ? "gap-3" : description && size === "md" ? "gap-2.5" : "gap-2",
        className,
      )}
    >
      <Avatar {...avatar} name={name} size={avatarSize} decorative />
      <span className={cn("flex min-w-0", size === "sm" ? "items-baseline gap-1.5" : "flex-col")}>
        {link ? (
          preview ? (
            <PreviewCard content={preview}>{link}</PreviewCard>
          ) : (
            link
          )
        ) : (
          <span className={look}>{name}</span>
        )}
        {description && (
          <span className="truncate type-helper-01 text-avatar-description">{description}</span>
        )}
      </span>
    </span>
  );
}
