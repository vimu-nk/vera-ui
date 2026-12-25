import { fillTemplate, TemplateEditor, toPlainText } from "@vera-ui/editor";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { doc, hires, letter, letterFields, p, toTheEnd } from "./data";

const meta = preview.meta({
  title: "Rich Text/Template Fields",
  component: TemplateEditor,
  parameters: { layout: "padded" },
  args: {
    label: "Offer Letter",
    defaultValue: letter,
    fields: letterFields,
    samples: hires,
    tools: ["headings", "bold", "italic", "link", "lists"],
    onValueChange: fn(),
    className: "max-w-2xl",
  },
});

/** A letter that is written once. Type { or press Insert Field to add a blank. */
export const OfferLetter = meta.story({});

/** The preview fills in the blanks for a real person. */
export const Preview = meta.story({
  args: { defaultView: "preview" },
  play: async () => {
    await expect(screen.getByRole("region", { name: "Preview" })).toHaveTextContent(
      "Dear Alice Shaw,",
    );
    await expect(screen.getByText("All 5 fields have a value for Alice Shaw.")).toBeInTheDocument();
  },
});

/** Two blanks have no value for this person, so they stand out before the letter goes out. */
export const MissingValues = meta.story({
  args: { defaultView: "preview", samples: hires.toReversed() },
  play: async () => {
    await expect(
      screen.getByText("No value for Jonathan Webster: Manager, Monthly Salary."),
    ).toBeInTheDocument();
    const filled = fillTemplate(letter, hires[1]?.values ?? {});
    await expect(filled.missing.map(({ id }) => id)).toEqual(["manager", "salary"]);
    await expect(toPlainText(filled.text)).toContain("Dear Jonathan Webster,");
  },
});

/** The list of blanks beside the cursor. */
export const TypeABrace = meta.story({
  args: { defaultValue: doc(p("Welcome, ")) },
  play: async () => {
    await toTheEnd(await screen.findByRole("textbox", { name: "Offer Letter" }));
    await userEvent.keyboard("{{");
    await waitFor(() => expect(screen.getByRole("listbox", { name: "Fields" })).toBeVisible());
    await userEvent.keyboard("job");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    await userEvent.keyboard("{Enter}");
    await expect(screen.getByRole("textbox", { name: "Offer Letter" })).toHaveTextContent(
      "Welcome, Job Title",
    );
    await userEvent.click(screen.getByRole("button", { name: "Insert Field" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Start Date" }));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Offer Letter" })).toHaveTextContent(
        "Welcome, Job TitleStart Date",
      ),
    );
    await settled();
  },
});
