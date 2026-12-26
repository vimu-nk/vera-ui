import { CaretDown, Textbox } from "@phosphor-icons/react";
import {
  Button,
  Icon,
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuTrigger,
  SegmentedControl,
  Select,
} from "@vera-ui/react";
import { cn, useWords } from "@vera-ui/react/kit";
import { Fragment, type ReactElement, useState } from "react";
import { emptyText, type RichText } from "../lib/rich-text";
import { fieldsIn, missingFields, type TemplateField, type TemplateValues } from "../lib/template";
import { InnerEditor, type RichTextEditorProps } from "../rich-text-editor/rich-text-editor";
import { RichTextView } from "../rich-text-view/rich-text-view";
import { templateEditorWords } from "../words";

/** Somebody the letter could go to, to see it filled in. */
export interface TemplateSample {
  id: string;
  /** "Diana Weatherby" */
  label: string;
  /** What goes into each blank, by its `id`. */
  values: TemplateValues;
}

export interface TemplateEditorProps extends Omit<RichTextEditorProps, "name"> {
  /** The blanks people can put in. They type { or press Insert Field. */
  fields: readonly TemplateField[];
  /** Real people or records for the preview. */
  samples: readonly TemplateSample[];
  /** @default "write" */
  defaultView?: "write" | "preview";
}

/**
 * Writes a letter or an email once, with blanks that your app fills in for each person. The
 * preview shows it for a real one, and says which blanks have no value.
 */
export function TemplateEditor({
  fields,
  samples,
  value,
  defaultValue,
  onValueChange,
  defaultView = "write",
  className,
  size = "md",
  rows = 8,
  ...editor
}: TemplateEditorProps): ReactElement {
  const words = useWords("templateEditor", templateEditorWords);
  const [view, setView] = useState(defaultView);
  const [own, setOwn] = useState<RichText>(value ?? defaultValue ?? emptyText);
  const text = value ?? own;
  const [who, setWho] = useState(samples[0]?.id ?? null);
  const sample = samples.find(({ id }) => id === who);
  const values = sample?.values ?? {};
  const missing = missingFields(text, values);
  const used = fieldsIn(text).length;
  const person = sample?.label ?? words.thisPreview;
  const lacking = samples.filter(({ values: each }) => missingFields(text, each).length > 0).length;
  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-3", className)}>
      <div className="flex min-h-control-md flex-wrap items-center gap-x-4 gap-y-2">
        <SegmentedControl
          aria-label={words.view}
          options={[
            { value: "write", label: words.write },
            { value: "preview", label: words.preview },
          ]}
          value={view}
          onValueChange={(next) => setView(next as typeof view)}
        />
        {view === "preview" && samples.length > 0 && (
          <span className="flex min-w-0 animate-enter items-center gap-2 type-body-compact-01 text-text-secondary reduced-motion:animate-none">
            {words.previewFor}
            <Select
              aria-label={words.previewForLabel}
              items={samples.map(({ id, label }) => ({ value: id, label }))}
              value={who}
              onValueChange={(next) => setWho(next as string)}
              className="w-56 max-w-full"
            />
          </span>
        )}
      </div>
      {/* The editor stays, so nobody loses their place or their undo steps. */}
      <div className={view === "write" ? undefined : "hidden"}>
        <InnerEditor
          {...editor}
          size={size}
          rows={rows}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next) => {
            setOwn(next);
            onValueChange?.(next);
          }}
          fields={fields}
          start={(insert) => <FieldMenu fields={fields} onChoose={insert} />}
        />
      </div>
      {view === "preview" && (
        <section
          key={who}
          aria-label={words.preview}
          className="min-w-0 animate-enter rounded-container border border-border-subtle-01 bg-layer-01 px-4 py-3 reduced-motion:animate-none"
        >
          <RichTextView
            value={text}
            values={values}
            size={size}
            empty={<p className="type-body-01 text-text-secondary">{words.noText}</p>}
          />
        </section>
      )}
      {used > 0 && (
        <p aria-live="polite" className="type-helper-01 text-text-secondary">
          {view === "preview"
            ? missing.length === 0
              ? words.allFilled(used, person)
              : words.noValueFor(person, missing.map(({ label }) => label).join(", "))
            : `${words.fieldsUsed(used)}${
                lacking > 0 ? ` ${words.peopleLacking(lacking, samples.length)}` : ""
              }`}
        </p>
      )}
    </div>
  );
}

function FieldMenu({
  fields,
  onChoose,
}: {
  fields: readonly TemplateField[];
  onChoose: (field: TemplateField) => void;
}): ReactElement {
  const words = useWords("templateEditor", templateEditorWords);
  const groups = [...new Set(fields.map(({ group }) => group ?? ""))];
  const rows = (group: string) =>
    fields
      .filter((field) => (field.group ?? "") === group)
      .map((field) => (
        <MenuItem key={field.id} onClick={() => setTimeout(() => onChoose(field), 40)}>
          {field.label}
        </MenuItem>
      ));
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            size="sm"
            variant="subtle"
            startIcon={<Icon icon={Textbox} />}
            endIcon={<Icon icon={CaretDown} weight="bold" size={12} />}
          />
        }
      >
        <span className="max-sm:sr-only">{words.insertField}</span>
      </MenuTrigger>
      <MenuContent className="min-w-52">
        {groups.map((group) => (
          <Fragment key={group}>
            {group ? (
              <MenuGroup>
                <MenuGroupLabel>{group}</MenuGroupLabel>
                {rows(group)}
              </MenuGroup>
            ) : (
              rows(group)
            )}
          </Fragment>
        ))}
      </MenuContent>
    </Menu>
  );
}
