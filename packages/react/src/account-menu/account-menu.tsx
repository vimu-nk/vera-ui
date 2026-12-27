import { CaretUpDown, Moon, SignOut, SlidersHorizontal } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useContext, useState } from "react";
import type { AvatarImage } from "../avatar/avatar";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { initials } from "../lib/initials";
import { useWords } from "../lib/use-words";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSubmenu,
  MenuSubmenuContent,
  MenuSubmenuTrigger,
  MenuTrigger,
} from "../menu/menu";
import { RailContext } from "../side-navigation/state";
import { accountMenuWords } from "./words";

export type ThemeChoice = "light" | "dark" | "system";
export type DensityChoice = "default" | "compact";

export interface AccountMenuProps {
  /** Whose account it is, as they write it. */
  name: string;
  /** Email or role, under the name. */
  email?: string;
  /** Address of their photo. Left out, or while it loads, their initials show. */
  image?: AvatarImage;
  /** avatar fits the App Header; row adds the name, for the foot of a Side Navigation. @default "avatar" */
  variant?: "avatar" | "row";
  /** Your own entries: MenuItems such as Your Profile and Help. */
  children?: ReactNode;
  /** The chosen theme. Give it with `onThemeChange` to add the Theme choice. */
  theme?: ThemeChoice;
  /** Called with the theme people chose. */
  onThemeChange?: (theme: ThemeChoice) => void;
  /** The chosen density. Give it with `onDensityChange` to add the Density choice. */
  density?: DensityChoice;
  /** Called with the density people chose. */
  onDensityChange?: (density: DensityChoice) => void;
  /** Adds Sign Out at the end, in red. */
  onSignOut?: () => void;
  /** @default "Sign Out" */
  signOutLabel?: string;
  className?: string;
}

function Photo({ name, image, large }: { name: string; image?: AvatarImage; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-account-avatar-background font-semibold text-account-avatar-text",
        large ? "size-9 type-label-02" : "size-7 type-label-01",
      )}
    >
      {initials(name)}
      {typeof image === "object" && <span className="absolute inset-0">{image}</span>}
      {typeof image === "string" && image && !failed && (
        <img
          src={image}
          alt=""
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  );
}

/**
 * Who is signed in, and everything about them: profile, theme, density and signing out. The
 * button is their photo or initials.
 */
export function AccountMenu({
  name,
  email,
  image,
  variant = "avatar",
  children,
  theme,
  onThemeChange,
  density,
  onDensityChange,
  onSignOut,
  signOutLabel,
  className,
}: AccountMenuProps): ReactElement {
  const words = useWords("accountMenu", accountMenuWords);
  const rail = useContext(RailContext);
  const row = variant === "row";
  const choices = Boolean(onThemeChange || onDensityChange);
  return (
    <Menu>
      <MenuTrigger
        render={<button type="button" />}
        className={cn(
          "flex cursor-pointer select-none items-center outline-none transition-colors duration-fast-02",
          row
            ? cn(
                "h-10 w-full gap-2 rounded-switcher px-1.5 hover:bg-switcher-background-hover data-[popup-open]:bg-switcher-background-hover",
                "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
                rail && "w-8 px-0.5",
              )
            : cn(
                "rounded-full p-0.5 max-md:p-1.5",
                "ring-app-header-item-background-active hover:ring-2 data-[popup-open]:ring-2",
                "focus-visible:outline-2 focus-visible:outline-app-header-focus",
              ),
          className,
        )}
      >
        <Photo name={name} image={image} />
        {row && !rail ? (
          <>
            <span className="sr-only">{words.account} </span>
            <span className="flex min-w-0 flex-1 flex-col text-start">
              <span className="truncate type-body-compact-01 font-medium text-account-name">
                {name}
              </span>
              {email && <span className="truncate type-legal-01 text-account-email">{email}</span>}
            </span>
            <Icon icon={CaretUpDown} size="sm" className="shrink-0 text-switcher-icon" />
          </>
        ) : (
          <span className="sr-only">
            {words.account} {name}
          </span>
        )}
      </MenuTrigger>
      <MenuContent align={row ? "start" : "end"} side={row ? "top" : "bottom"} className="min-w-60">
        <div className="flex items-center gap-3 px-2 py-2">
          <Photo name={name} image={image} large />
          <div className="min-w-0">
            <div className="truncate type-heading-compact-01 text-account-name">{name}</div>
            {email && <div className="truncate type-helper-01 text-account-email">{email}</div>}
          </div>
        </div>
        <MenuSeparator />
        {children}
        {choices && children && <MenuSeparator />}
        {onThemeChange && (
          <Choice
            label={words.theme}
            icon={Moon}
            value={theme ?? "system"}
            onChange={(value) => onThemeChange(value as ThemeChoice)}
            options={[
              { value: "light", label: words.light },
              { value: "dark", label: words.dark },
              { value: "system", label: words.system },
            ]}
          />
        )}
        {onDensityChange && (
          <Choice
            label={words.density}
            icon={SlidersHorizontal}
            value={density ?? "default"}
            onChange={(value) => onDensityChange(value as DensityChoice)}
            options={[
              { value: "default", label: words.comfortable },
              { value: "compact", label: words.compact },
            ]}
          />
        )}
        {onSignOut && (
          <>
            {(children || choices) && <MenuSeparator />}
            <MenuItem tone="danger" icon={<Icon icon={SignOut} />} onClick={onSignOut}>
              {signOutLabel ?? words.signOut}
            </MenuItem>
          </>
        )}
      </MenuContent>
    </Menu>
  );
}

function Choice({
  label,
  icon,
  value,
  options,
  onChange,
}: {
  label: string;
  icon: typeof Moon;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const chosen = options.find((option) => option.value === value);
  return (
    <MenuSubmenu>
      <MenuSubmenuTrigger icon={<Icon icon={icon} />}>
        <span className="flex justify-between gap-4">
          {label}
          <span className="text-account-email">{chosen?.label}</span>
        </span>
      </MenuSubmenuTrigger>
      <MenuSubmenuContent>
        <MenuRadioGroup value={value} onValueChange={(next) => onChange(String(next))}>
          {options.map((option) => (
            <MenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuSubmenuContent>
    </MenuSubmenu>
  );
}
