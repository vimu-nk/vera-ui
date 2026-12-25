import {
  ArrowSquareOut,
  ColumnsPlusLeft,
  ColumnsPlusRight,
  LinkBreak,
  RowsPlusBottom,
  RowsPlusTop,
  Trash,
} from "@phosphor-icons/react";
import type { Editor } from "@tiptap/core";
import {
  Button,
  IconButton,
  SegmentedControl,
  TextInput,
  Toolbar,
  type ToolbarAction,
} from "@vera-ui/react";
import { cn } from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import { readAddress } from "../lib/rich-text";
import { useLive } from "../lib/use-live";

type Place = "link" | "picture" | "table" | null;

/** Runs a change and brings the cursor back to the text, also after a menu has closed. */
export function run(editor: Editor, change: () => unknown): void {
  change();
  editor.view.focus();
  setTimeout(() => {
    if (!editor.isDestroyed && !document.activeElement?.closest("[data-rich-strip]"))
      editor.view.focus();
  }, 60);
}

/**
 * Tools for the thing the cursor is in: a link, a picture or a table. They fold out at the bottom
 * edge of the box, so the text never moves under the cursor and nothing covers it.
 */
export function Strip({
  editor,
  linking,
  onLinking,
  disabled,
}: {
  editor: Editor;
  linking: boolean;
  onLinking: (linking: boolean) => void;
  disabled: boolean;
}): ReactElement {
  const at = useLive(editor, (now) => ({
    place: (now.isActive("image")
      ? "picture"
      : now.isActive("link")
        ? "link"
        : now.isActive("table")
          ? "table"
          : null) as Place,
    href: String(now.getAttributes("link").href ?? ""),
    alt: String(now.getAttributes("image").alt ?? ""),
    size: String(now.getAttributes("image").size ?? "full"),
    from: now.state.selection.from,
    bare: now.state.selection.empty,
  }));
  const place: Place = disabled ? null : linking ? "link" : at.place;
  // What was there stays while it folds away.
  const [shown, setShown] = useState<Place>(place);
  if (place && place !== shown) setShown(place);
  return (
    <div
      data-rich-strip=""
      inert={!place}
      onTransitionEnd={(event) => {
        if (!place && event.target === event.currentTarget) setShown(null);
      }}
      className={cn(
        "grid transition-[grid-template-rows] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
        place ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
      )}
    >
      <div className="min-w-0 overflow-hidden">
        {shown === "link" && (
          <LinkStrip
            key={linking ? "new" : at.href}
            editor={editor}
            href={at.href}
            typing={linking}
            words={linking && at.bare && !at.href}
            onTyping={onLinking}
          />
        )}
        {shown === "picture" && (
          <PictureStrip key={at.from} editor={editor} alt={at.alt} size={at.size} />
        )}
        {shown === "table" && <TableStrip editor={editor} />}
      </div>
    </div>
  );
}

function Shell({ label, children }: { label: string; children: ReactNode }): ReactElement {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would join the form around it
    <div
      role="group"
      aria-label={`${label} Tools`}
      className="flex min-h-11 min-w-0 flex-wrap items-center gap-x-3 gap-y-2 border-t border-input-border bg-layer-sunken px-3 py-1.5"
    >
      <span aria-hidden="true" className="type-label-01 font-semibold text-text-secondary">
        {label}
      </span>
      {children}
    </div>
  );
}

function LinkStrip({
  editor,
  href,
  typing,
  words,
  onTyping,
}: {
  editor: Editor;
  href: string;
  typing: boolean;
  words: boolean;
  onTyping: (typing: boolean) => void;
}): ReactElement {
  const [address, setAddress] = useState(href.replace(/^mailto:/, ""));
  const [text, setText] = useState("");
  const [wrong, setWrong] = useState(false);
  const form = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Wait for the strip to be there before the cursor goes into it.
    if (typing) requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
  }, [typing]);

  const save = () => {
    const link = readAddress(address);
    if (!link) {
      setWrong(true);
      form.current?.querySelector<HTMLInputElement>("input[data-address]")?.focus();
      return;
    }
    onTyping(false);
    run(editor, () => {
      if (words)
        editor
          .chain()
          .focus()
          .insertContent([
            {
              type: "text",
              text: text.trim() || address.trim(),
              marks: [{ type: "link", attrs: { href: link } }],
            },
            { type: "text", text: " " },
          ])
          .run();
      else editor.chain().focus().extendMarkRange("link").setLink({ href: link }).run();
    });
  };
  const leave = () => {
    onTyping(false);
    editor.commands.focus();
  };
  if (!typing)
    return (
      <Shell label="Link">
        <span className="min-w-0 flex-1 truncate type-body-compact-01 text-text-primary">
          {href.replace(/^(https?:\/\/|mailto:)/, "")}
        </span>
        <span className="flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => onTyping(true)}>
            Change
          </Button>
          <IconButton
            size="sm"
            icon={ArrowSquareOut}
            label="Open Link"
            href={href}
            {...{ target: "_blank", rel: "noopener noreferrer" }}
          />
          <IconButton
            size="sm"
            icon={LinkBreak}
            label="Remove Link"
            onClick={() =>
              run(editor, () => editor.chain().focus().extendMarkRange("link").unsetLink().run())
            }
          />
        </span>
      </Shell>
    );
  return (
    <Shell label="Link">
      {/* biome-ignore lint/a11y/noStaticElementInteractions: keys pressed in the boxes inside */}
      <div
        ref={form}
        className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            // The form around the editor must not be sent.
            event.preventDefault();
            save();
          } else if (event.key === "Escape") {
            event.stopPropagation();
            leave();
          }
        }}
      >
        {words && (
          <TextInput
            size="sm"
            aria-label="Words"
            placeholder="Words"
            value={text}
            onValueChange={setText}
            className="min-w-32 flex-1"
          />
        )}
        <TextInput
          size="sm"
          data-address=""
          aria-label="Address"
          aria-invalid={wrong || undefined}
          placeholder="Web or email address"
          inputMode="url"
          value={address}
          onValueChange={(next) => {
            setAddress(next);
            setWrong(false);
          }}
          className="min-w-44 flex-2"
        />
        <span className="flex gap-1">
          <Button size="sm" onClick={save}>
            {href ? "Save" : "Add Link"}
          </Button>
          <Button size="sm" variant="ghost" onClick={leave}>
            Cancel
          </Button>
        </span>
        {wrong && (
          <p role="alert" className="w-full type-helper-01 text-text-error">
            Enter an address such as example.com/help or name@company.com.
          </p>
        )}
      </div>
    </Shell>
  );
}

function PictureStrip({
  editor,
  alt,
  size,
}: {
  editor: Editor;
  alt: string;
  size: string;
}): ReactElement {
  return (
    <Shell label="Picture">
      <TextInput
        size="sm"
        aria-label="What the Picture Shows"
        placeholder="What it shows, for people who can't see it"
        value={alt}
        onValueChange={(next) => editor.commands.updateAttributes("image", { alt: next })}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== "Escape") return;
          event.preventDefault();
          event.stopPropagation();
          editor.commands.focus();
        }}
        className="min-w-48 flex-1"
      />
      <span className="flex items-center gap-2">
        <SegmentedControl
          size="sm"
          aria-label="Picture Size"
          options={[
            { value: "small", label: "Small" },
            { value: "medium", label: "Medium" },
            { value: "full", label: "Full" },
          ]}
          value={size}
          onValueChange={(next) => editor.commands.updateAttributes("image", { size: next })}
        />
        <IconButton
          size="sm"
          icon={Trash}
          label="Remove Picture"
          onClick={() => run(editor, () => editor.commands.deleteSelection())}
        />
      </span>
    </Shell>
  );
}

function TableStrip({ editor }: { editor: Editor }): ReactElement {
  const heading = useLive(editor, (now) => now.isActive("tableHeader"));
  const act = (change: () => unknown) => () => run(editor, change);
  const { commands } = editor;
  const actions: ToolbarAction[] = [
    {
      id: "above",
      label: "Add Row Above",
      icon: RowsPlusTop,
      onClick: act(() => commands.addRowBefore()),
      disabled: heading,
    },
    {
      id: "below",
      label: "Add Row Below",
      icon: RowsPlusBottom,
      onClick: act(() => commands.addRowAfter()),
    },
    {
      id: "before",
      label: "Add Column Before",
      icon: ColumnsPlusLeft,
      onClick: act(() => commands.addColumnBefore()),
    },
    {
      id: "after",
      label: "Add Column After",
      icon: ColumnsPlusRight,
      onClick: act(() => commands.addColumnAfter()),
    },
    {
      id: "row",
      group: "remove",
      label: "Remove Row",
      showLabel: true,
      onClick: act(() => commands.deleteRow()),
    },
    {
      id: "column",
      group: "remove",
      label: "Remove Column",
      showLabel: true,
      onClick: act(() => commands.deleteColumn()),
    },
    {
      id: "table",
      group: "remove",
      label: "Remove Table",
      showLabel: true,
      tone: "danger",
      onClick: act(() => commands.deleteTable()),
    },
  ];
  return (
    <Shell label="Table">
      <div className="min-w-0 flex-1">
        <Toolbar aria-label="Table" size="sm" actions={actions} />
      </div>
    </Shell>
  );
}
