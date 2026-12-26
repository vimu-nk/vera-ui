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
import { cn, useWords } from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import { readAddress } from "../lib/rich-text";
import { useLive } from "../lib/use-live";
import { richTextEditorWords } from "../words";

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
            withWords={linking && at.bare && !at.href}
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

function Shell({
  label,
  tools,
  children,
}: {
  label: string;
  tools: string;
  children: ReactNode;
}): ReactElement {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset would join the form around it
    <div
      role="group"
      aria-label={tools}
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
  withWords,
  onTyping,
}: {
  editor: Editor;
  href: string;
  typing: boolean;
  /** Asks for the words as well, because none are chosen. */
  withWords: boolean;
  onTyping: (typing: boolean) => void;
}): ReactElement {
  const words = useWords("richTextEditor", richTextEditorWords);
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
      if (withWords)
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
      <Shell label={words.link} tools={words.linkTools}>
        <span className="min-w-0 flex-1 truncate type-body-compact-01 text-text-primary">
          {href.replace(/^(https?:\/\/|mailto:)/, "")}
        </span>
        <span className="flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => onTyping(true)}>
            {words.change}
          </Button>
          <IconButton
            size="sm"
            icon={ArrowSquareOut}
            label={words.openLink}
            href={href}
            {...{ target: "_blank", rel: "noopener noreferrer" }}
          />
          <IconButton
            size="sm"
            icon={LinkBreak}
            label={words.removeLink}
            onClick={() =>
              run(editor, () => editor.chain().focus().extendMarkRange("link").unsetLink().run())
            }
          />
        </span>
      </Shell>
    );
  return (
    <Shell label={words.link} tools={words.linkTools}>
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
        {withWords && (
          <TextInput
            size="sm"
            aria-label={words.linkWords}
            placeholder={words.linkWords}
            value={text}
            onValueChange={setText}
            className="min-w-32 flex-1"
          />
        )}
        <TextInput
          size="sm"
          data-address=""
          aria-label={words.address}
          aria-invalid={wrong || undefined}
          placeholder={words.addressHint}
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
            {href ? words.save : words.addLink}
          </Button>
          <Button size="sm" variant="ghost" onClick={leave}>
            {words.cancel}
          </Button>
        </span>
        {wrong && (
          <p role="alert" className="w-full type-helper-01 text-text-error">
            {words.wrongAddress}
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
  const words = useWords("richTextEditor", richTextEditorWords);
  return (
    <Shell label={words.picture} tools={words.pictureTools}>
      <TextInput
        size="sm"
        aria-label={words.pictureShows}
        placeholder={words.pictureShowsHint}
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
          aria-label={words.pictureSize}
          options={[
            { value: "small", label: words.small },
            { value: "medium", label: words.medium },
            { value: "full", label: words.full },
          ]}
          value={size}
          onValueChange={(next) => editor.commands.updateAttributes("image", { size: next })}
        />
        <IconButton
          size="sm"
          icon={Trash}
          label={words.removePicture}
          onClick={() => run(editor, () => editor.commands.deleteSelection())}
        />
      </span>
    </Shell>
  );
}

function TableStrip({ editor }: { editor: Editor }): ReactElement {
  const words = useWords("richTextEditor", richTextEditorWords);
  const heading = useLive(editor, (now) => now.isActive("tableHeader"));
  const act = (change: () => unknown) => () => run(editor, change);
  const { commands } = editor;
  const actions: ToolbarAction[] = [
    {
      id: "above",
      label: words.addRowAbove,
      icon: RowsPlusTop,
      onClick: act(() => commands.addRowBefore()),
      disabled: heading,
    },
    {
      id: "below",
      label: words.addRowBelow,
      icon: RowsPlusBottom,
      onClick: act(() => commands.addRowAfter()),
    },
    {
      id: "before",
      label: words.addColumnBefore,
      icon: ColumnsPlusLeft,
      onClick: act(() => commands.addColumnBefore()),
    },
    {
      id: "after",
      label: words.addColumnAfter,
      icon: ColumnsPlusRight,
      onClick: act(() => commands.addColumnAfter()),
    },
    {
      id: "row",
      group: "remove",
      label: words.removeRow,
      showLabel: true,
      onClick: act(() => commands.deleteRow()),
    },
    {
      id: "column",
      group: "remove",
      label: words.removeColumn,
      showLabel: true,
      onClick: act(() => commands.deleteColumn()),
    },
    {
      id: "table",
      group: "remove",
      label: words.removeTable,
      showLabel: true,
      tone: "danger",
      onClick: act(() => commands.deleteTable()),
    },
  ];
  return (
    <Shell label={words.table} tools={words.tableTools}>
      <div className="min-w-0 flex-1">
        <Toolbar aria-label={words.table} size="sm" actions={actions} />
      </div>
    </Shell>
  );
}
