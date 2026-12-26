import { MagnifyingGlass } from "@phosphor-icons/react";
import { type ReactElement, useEffect, useRef, useState } from "react";
import { Icon } from "../icon/icon";
import { Kbd } from "../kbd/kbd";
import { mergeRefs, setNativeValue } from "../lib/refs";
import { useWords } from "../lib/use-words";
import { TextInput, type TextInputProps } from "../text-input/text-input";
import { searchInputWords } from "./words";

export interface SearchInputProps extends Omit<TextInputProps, "type" | "startIcon"> {
  /** Called with the text when Enter is pressed. */
  onSearch?: (query: string) => void;
  /**
   * A key that focuses the search from anywhere on the page, shown in the field while empty,
   * for example `["/"]` or `["mod", "k"]`.
   */
  shortcut?: readonly string[];
  /** Names the search for screen readers when there is no visible label. @default "Search" */
  "aria-label"?: string;
}

/**
 * Search with a magnifier, a clear button and Escape to clear. An optional shortcut such as
 * "/" focuses it from anywhere, as in GitHub and Linear.
 */
export function SearchInput({
  onSearch,
  shortcut,
  clearable = true,
  placeholder,
  onKeyDown,
  onFocus,
  onBlur,
  ref,
  "aria-label": ariaLabel,
  ...rest
}: SearchInputProps): ReactElement {
  const words = useWords("searchInput", searchInputWords);
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [empty, setEmpty] = useState(
    () => String(rest.value ?? rest.defaultValue ?? "").length === 0,
  );
  const isEmpty = rest.value !== undefined ? String(rest.value).length === 0 : empty;

  useEffect(() => {
    if (!shortcut?.length) return;
    const wanted = shortcut.map((key) => key.toLowerCase());
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      const key = event.key.toLowerCase();
      const needsMod = wanted.includes("mod");
      const mod = event.metaKey || event.ctrlKey;
      const main = wanted.filter((part) => !["mod", "shift", "alt"].includes(part));
      if (needsMod !== mod || !main.includes(key)) return;
      event.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcut]);

  return (
    <TextInput
      {...rest}
      ref={mergeRefs(inputRef, ref)}
      type="search"
      role="searchbox"
      aria-label={ariaLabel ?? words.label}
      aria-keyshortcuts={
        shortcut?.length ? shortcut.join("+").replace("mod", "Control") : undefined
      }
      placeholder={placeholder ?? words.placeholder}
      clearable={clearable}
      startIcon={<Icon icon={MagnifyingGlass} />}
      onChange={(event) => {
        setEmpty(event.currentTarget.value.length === 0);
        rest.onChange?.(event);
      }}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const input = event.currentTarget;
        if (event.key === "Enter") onSearch?.(input.value);
        if (event.key === "Escape") {
          event.preventDefault();
          if (input.value) setNativeValue(input, "");
          else input.blur();
        }
      }}
      endSlot={
        shortcut?.length && isEmpty && !focused ? (
          <Kbd keys={shortcut} aria-hidden="true" className="pointer-events-none" />
        ) : null
      }
    />
  );
}
