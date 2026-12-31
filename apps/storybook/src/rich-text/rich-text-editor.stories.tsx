import { type RichText, RichTextEditor } from "@vera-ui/editor";
import { Field } from "@vera-ui/react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { clipboardEvent } from "../clipboard-event";
import { settled, wait } from "../layout/settled";
import { doc, linked, notice, p, sources } from "./data";

const meta = preview.meta({
  title: "Rich Text/Rich Text Editor",
  component: RichTextEditor,
  parameters: { layout: "padded" },
  args: { onValueChange: fn(), className: "max-w-3xl" },
});

const text = (name = "Text") => screen.findByRole("textbox", { name });
const last = (fake: unknown) => (fake as { mock: { lastCall: [RichText] } }).mock.lastCall[0];

/** Opens the menu of things to put in, and presses one. */
const insert = async (what: string) => {
  await userEvent.click(screen.getByRole("button", { name: "Insert" }));
  await userEvent.click(await screen.findByRole("menuitem", { name: what }));
};

/** Draws a picture, as if somebody picked a photo. */
const picture = async (name = "shelf.png") => {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 300;
  const paint = canvas.getContext("2d") as CanvasRenderingContext2D;
  paint.fillStyle = "#c9d6e8";
  paint.fillRect(0, 0, 640, 300);
  paint.fillStyle = "#27466f";
  for (const [x, y, w, height] of [
    [40, 200, 560, 14],
    [40, 90, 560, 14],
    [70, 120, 70, 80],
    [160, 150, 110, 50],
    [300, 30, 60, 60],
    [380, 50, 120, 40],
  ] as const)
    paint.fillRect(x, y, w, height);
  const blob = await new Promise<Blob>((done) => canvas.toBlob((made) => done(made as Blob)));
  return new File([blob], name, { type: "image/png" });
};

/** A notice with most of what a text can hold. Try it: type, press the tools, paste from Word. */
export const ANotice = meta.story({
  args: { label: "Notice", defaultValue: notice, mentions: sources },
});

/** In a Field it takes the label, the help and the error from there. */
export const InAForm = meta.story({
  args: { rows: 3, placeholder: "What happened, and what did you do about it?" },
  render: (args) => (
    <Field
      label="What Happened"
      description="Your manager and the safety team can read this."
      required
      className="max-w-2xl"
    >
      <RichTextEditor {...args} name="report" />
    </Field>
  ),
  play: async ({ args }) => {
    const box = await text("What Happened");
    await expect(box).toHaveAccessibleDescription(/Your manager and the safety team/);
    await userEvent.click(box);
    await userEvent.keyboard("A pallet fell from rack 4. ");
    await userEvent.keyboard("{Control>}b{/Control}Nobody was hurt.");
    await expect(screen.getByRole("button", { name: "Bold" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(last(args.onValueChange)).toEqual(
      doc(
        p("A pallet fell from rack 4. ", {
          type: "text",
          text: "Nobody was hurt.",
          marks: [{ type: "bold" }],
        }),
      ),
    );
    await settled();
  },
});

/** Typing "- ", "1. ", "[] " or "## " starts a list or a heading, without any button. */
export const TypingShortcuts = meta.story({
  args: { label: "Notes" },
  play: async ({ args }) => {
    await userEvent.click(await text("Notes"));
    await userEvent.keyboard(
      "## Team Meeting{Enter}- Schedule for January{Enter}Overtime{Enter}{Enter}",
    );
    await userEvent.keyboard("[[] Send the minutes");
    await expect(last(args.onValueChange).content?.map(({ type }) => type)).toEqual([
      "heading",
      "bulletList",
      "taskList",
    ]);
    await settled();
  },
});

/** The cursor is in a link, so its tools fold out at the bottom. Ctrl K opens them too. */
export const LinkTools = meta.story({
  args: {
    label: "Notice",
    rows: 3,
    defaultValue: doc(
      p("Read the ", linked("travel policy", "https://example.com/travel"), " first."),
    ),
  },
  play: async () => {
    await userEvent.click(await text("Notice"));
    await userEvent.click(screen.getByText("travel policy"));
    const strip = await screen.findByRole("group", { name: "Link Tools" });
    await waitFor(() => expect(strip).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Change" }));
    const address = await screen.findByRole("textbox", { name: "Address" });
    await waitFor(() => expect(address).toHaveFocus());
    await userEvent.clear(address);
    await userEvent.type(address, "not an address{Enter}");
    await expect(await screen.findByRole("alert")).toHaveTextContent(/Enter an address/);
    await userEvent.clear(address);
    await userEvent.type(address, "example.com/policies/travel{Enter}");
    await waitFor(() =>
      expect(screen.getByText("travel policy").closest("a")).toHaveAttribute(
        "href",
        "https://example.com/policies/travel",
      ),
    );
    await settled();
  },
});

/** Rows and columns are added and removed at the bottom, where they never cover the table. */
export const TableTools = meta.story({
  args: { label: "Price List", rows: 4 },
  play: async () => {
    const box = await text("Price List");
    await userEvent.click(box);
    await insert("Table");
    await userEvent.click(await screen.findByRole("menuitem", { name: "3 Columns, 3 Rows" }));
    await waitFor(() => expect(box.querySelectorAll("tr")).toHaveLength(3));
    await waitFor(() => expect(box).toHaveFocus());
    await userEvent.keyboard("Service{Tab}Price{Tab}Days{Tab}Oil change");
    await waitFor(() => expect(screen.getByRole("group", { name: "Table Tools" })).toBeVisible());
    await userEvent.click(screen.getByRole("button", { name: "Add Row Below" }));
    await expect(box.querySelectorAll("tr")).toHaveLength(4);
    await settled();
  },
});

/** A new table gets the size that people point at. */
export const TableSize = meta.story({
  args: { label: "Price List", rows: 4 },
  play: async () => {
    const box = await text("Price List");
    await userEvent.click(box);
    await insert("Table");
    await screen.findByRole("menuitem", { name: "3 Columns, 3 Rows" });
    // The fourth square in the second row.
    await userEvent.hover(document.querySelector("[data-cell='9']") as HTMLElement);
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "4 Columns, 2 Rows" })).toBeVisible(),
    );
    await userEvent.click(document.querySelector("[data-cell='9']") as HTMLElement);
    await waitFor(() => expect(box.querySelectorAll("tr")).toHaveLength(2));
    await expect(box.querySelectorAll("th")).toHaveLength(4);
    await waitFor(() => expect(box).toHaveFocus());
    await userEvent.keyboard("Service{Tab}Price{Tab}Days{Tab}Branch");
    await settled();
  },
});

/**
 * On an empty line, / opens the same list as the Insert button. In the middle of a sentence it is
 * only a slash.
 */
export const InsertWithASlash = meta.story({
  args: { label: "Price List", rows: 6 },
  play: async () => {
    const box = await text("Price List");
    await userEvent.click(box);
    await userEvent.keyboard("Tires and/or oil");
    await expect(screen.queryByRole("listbox")).toBeNull();
    await userEvent.keyboard("{Enter}/");
    await waitFor(() => expect(screen.getByRole("listbox", { name: "Insert" })).toBeVisible());
    await userEvent.keyboard("tab");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
    await userEvent.keyboard("{Enter}");
    await screen.findByRole("menuitem", { name: "3 Columns, 3 Rows" });
    await waitFor(() => expect(document.activeElement?.closest("[role=menu]")).not.toBeNull());
    await userEvent.keyboard("{ArrowRight}{ArrowUp}");
    await screen.findByRole("menuitem", { name: "4 Columns, 2 Rows" });
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(box.querySelectorAll("th")).toHaveLength(4));
    await expect(box.querySelectorAll("tr")).toHaveLength(2);
    await expect(box).not.toHaveTextContent("/tab");
    await waitFor(() => expect(box).toHaveFocus());
    await userEvent.keyboard("Service{Tab}Price{Tab}Days{Tab}Branch");
    await settled();
  },
});

/** With little room, bold, italic and link join the menu of looks. Nothing hides behind dots. */
export const LittleRoom = meta.story({
  args: { label: "Notes", rows: 3, className: "max-w-78", defaultValue: doc(p("Call back.")) },
  play: async ({ args }) => {
    await userEvent.click(await text("Notes"));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Bold" })).toBeNull());
    const bar = screen.getByRole("toolbar", { name: "Text Tools" });
    await expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth + 1);
    await userEvent.keyboard("{Control>}a{/Control}");
    await userEvent.click(screen.getByRole("button", { name: "Formatting" }));
    await userEvent.click(await screen.findByRole("menuitemcheckbox", { name: /^Bold/ }));
    await waitFor(() => expect(JSON.stringify(last(args.onValueChange))).toContain('"bold"'));
    await settled();
  },
});

/** The picture shows at once and is sent in the background. This one fails the first time. */
export const PictureUpload = meta.story({
  args: {
    label: "Report",
    rows: 3,
    defaultValue: doc(p("The shelf in aisle 7 is bent.")),
    onUpload: (() => {
      let times = 0;
      return async (file: File) => {
        await wait(200);
        times += 1;
        if (times === 1) throw new Error("offline");
        return { src: URL.createObjectURL(file), alt: "A bent shelf with four boxes" };
      };
    })(),
  },
  play: async ({ args }) => {
    await text("Report");
    await userEvent.upload(screen.getByLabelText("Choose Pictures"), await picture());
    const again = await screen.findByRole("button", { name: "Try Again" }, { timeout: 3000 });
    // Nothing half-sent ever reaches the value.
    await expect(JSON.stringify(last(args.onValueChange))).not.toContain("image");
    await userEvent.click(again);
    const image = await screen.findByRole(
      "img",
      { name: "A bent shelf with four boxes" },
      { timeout: 3000 },
    );
    await userEvent.click(image);
    await waitFor(() => expect(screen.getByRole("group", { name: "Picture Tools" })).toBeVisible());
    const alt = screen.getByRole("textbox", { name: "What the Picture Shows" });
    await expect(alt).toHaveValue("A bent shelf with four boxes");
    await userEvent.click(screen.getByRole("radio", { name: "Medium" }));
    await waitFor(() => expect(JSON.stringify(last(args.onValueChange))).toContain('"medium"'));
    await settled();
  },
});

/** What Word puts on the clipboard: its own lists, fonts and colors. Only the structure stays. */
export const PasteFromWord = meta.story({
  args: { label: "Policy" },
  play: async ({ args }) => {
    const box = await text("Policy");
    await userEvent.click(box);
    const item = (level: number, sign: string, words: string) =>
      `<p class=MsoListParagraph style='margin-left:.5in;mso-list:l0 level${level} lfo1'><![if !supportLists]><span style='font-family:Symbol;mso-list:Ignore'>${sign}<span style='font:7.0pt "Times New Roman"'>&nbsp;&nbsp;</span></span><![endif]><span style='color:#C00000'>${words}</span></p>`;
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office"><head><style>p.MsoNormal{color:red}</style></head><body>
      <h1 style='color:#2F5496'>Leave Policy<o:p></o:p></h1>
      <p class=MsoNormal><b>From January</b> you ask for leave in the app.<o:p></o:p></p>
      <p class=MsoNormal><o:p>&nbsp;</o:p></p>
      ${item(1, "·", "Vacation")}${item(2, "o", "Ten days in the first year")}${item(1, "·", "Sick leave")}
      <p class=MsoNormal>Then:</p>${item(1, "1.", "Ask your manager")}${item(1, "2.", "Wait for the email")}</body></html>`;
    const data = new DataTransfer();
    data.setData("text/html", html);
    data.setData("text/plain", "Leave Policy");
    box.dispatchEvent(clipboardEvent("paste", data));
    const saved = last(args.onValueChange);
    await expect(saved.content?.map(({ type }) => type)).toEqual([
      "heading",
      "paragraph",
      "bulletList",
      "paragraph",
      "orderedList",
    ]);
    // The second level is a list inside the first item.
    await expect(saved.content?.[2]?.content).toHaveLength(2);
    await expect(JSON.stringify(saved)).not.toMatch(/C00000|mso|·/);
    await settled();
  },
});

/** Escape and then Tab leaves the text, also from a list, so the keyboard never gets stuck. */
export const LeaveWithTheKeyboard = meta.story({
  args: { label: "Notes", rows: 3, tools: ["bold", "italic", "lists", "link"] },
  render: (args) => (
    <div className="flex max-w-xl flex-col items-start gap-3">
      <RichTextEditor {...args} />
      <button type="button" className="type-body-01 text-link-text">
        The Next Thing
      </button>
    </div>
  ),
  play: async () => {
    const box = await text("Notes");
    await userEvent.click(box);
    await userEvent.keyboard("- One{Enter}Two{Tab}");
    await expect(box).toHaveFocus();
    await expect(box.querySelectorAll("ul ul li")).toHaveLength(1);
    await userEvent.keyboard("{Escape}{Tab}");
    await expect(box).not.toHaveFocus();
    await settled();
  },
});

/** A soft limit, a smaller set of tools, and a box that scrolls after eight lines. */
export const ShortTexts = meta.story({
  args: {
    label: "About This Course",
    size: "sm",
    rows: 3,
    maxRows: 8,
    maxCount: 120,
    tools: ["bold", "italic", "lists"],
    className: "max-w-md",
    defaultValue: doc(
      p(
        "Twelve evenings on bookkeeping for small stores. You need no experience, only a calculator and a pencil. Bring your receipts.",
      ),
    ),
  },
});

/** Switched off, for example while somebody else is approving it. */
export const Disabled = meta.story({
  args: { label: "Notice", rows: 2, disabled: true, defaultValue: doc(p("Waiting for approval.")) },
});
