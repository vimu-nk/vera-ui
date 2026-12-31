import { MessageBox, type RichMessage, type RichText, RichTextView } from "@vera-ui/editor";
import { type CommentData, CommentThread } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled, wait } from "../layout/settled";
import { at, details, doc, inv, p, sources, toTheEnd } from "./data";

const meta = preview.meta({
  title: "Rich Text/Message Box",
  component: MessageBox,
  parameters: { layout: "padded" },
  args: { onSend: fn(() => wait(300)), className: "max-w-xl" },
});

const box = (name = "Message") => screen.findByRole("textbox", { name });

/** One quiet line until people need more. Ctrl and Enter sends. */
export const Default = meta.story({
  args: { mentions: sources, files: true },
  play: async ({ args }) => {
    await userEvent.click(await box());
    await userEvent.keyboard("The boxes arrived this morning.");
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await waitFor(() =>
      expect(args.onSend).toHaveBeenCalledWith(
        expect.objectContaining({ plain: "The boxes arrived this morning.", files: [] }),
      ),
    );
    await waitFor(async () => expect((await box()).textContent).toBe(""), { timeout: 3000 });
    await waitFor(async () => expect(await box()).toHaveFocus());
    await settled();
  },
});

/** With the tools open, a file, and a draft that is kept on this device. */
export const WithEverything = meta.story({
  args: {
    mentions: sources,
    files: true,
    draftKey: "story-everything",
    defaultValue: doc(p(at("marcus"), " the count is in the file. Can you check rack 4?")),
  },
  play: async () => {
    await box();
    await userEvent.click(screen.getByRole("button", { name: "Text Tools" }));
    await userEvent.upload(
      screen.getByLabelText("Choose Files"),
      new File(["a,b".repeat(4000)], "stock-count-warehouse-2-december.csv", { type: "text/csv" }),
    );
    await expect(await screen.findByRole("list", { name: "Files" })).toBeInTheDocument();
    await toTheEnd(await box());
    await userEvent.keyboard(" Thanks!");
    await expect(await screen.findByText("Draft saved", {}, { timeout: 3000 })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("toolbar", { name: "Text Tools" })).toBeVisible());
    localStorage.removeItem("vera-draft:story-everything");
    await settled();
  },
});

/** The connection failed. The words and the files are still there. */
export const DidNotSend = meta.story({
  args: {
    onSend: async () => {
      await wait(200);
      throw new Error("offline");
    },
  },
  play: async () => {
    await userEvent.click(await box());
    await userEvent.keyboard("Can you move the lesson to 4 PM?");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    await expect(await screen.findByRole("alert", {}, { timeout: 3000 })).toHaveTextContent(
      "It didn't send. Everything is still here, so you can try again.",
    );
    await expect(await box()).toHaveTextContent("Can you move the lesson to 4 PM?");
    await settled();
  },
});

/** A note for your own team is purple and says who sees it, so it is never mistaken for a reply. */
export const InternalNote = meta.story({
  args: {
    label: "Internal Note",
    placeholder: "Write a note",
    submitLabel: "Save Note",
    tone: "note",
    mentions: sources,
  },
  play: async () => {
    await expect(screen.getByText("Only your team sees this")).toBeVisible();
    await expect(await box("Internal Note")).toHaveAccessibleDescription(
      /^Only your team sees this\./,
    );
  },
});

/** The kinds and the size of files can be limited. */
export const FileLimits = meta.story({
  args: { files: true, accept: "image/*,.pdf", maxFileSize: 2_000_000 },
  play: async () => {
    await box();
    const input = screen.getByLabelText("Choose Files");
    await userEvent.upload(input, new File([new Uint8Array(2_400_000)], "scan.pdf"), {
      applyAccept: false,
    });
    await expect(await screen.findByRole("alert")).toHaveTextContent(
      "scan.pdf is too large. Files can be up to 2.0 MB.",
    );
    await settled();
  },
});

/** In a comment thread, for new comments, replies and changes. */
export const InAThread = meta.story({
  render: function Render() {
    const [comments, setComments] = useState<CommentData[]>(() => [
      comment(
        "1",
        "Diana Weatherby",
        doc(p(inv("inv-2087"), " is five days late. ", at("nancy"), " did they say why?")),
      ),
    ]);
    const add = async ({ text, plain }: RichMessage, parent?: string) => {
      await wait(200);
      const made = {
        ...comment(String(Date.now()), "Nancy Parker", text),
        text: plain,
        mine: true,
      };
      setComments((now) =>
        parent
          ? now.map((each) =>
              each.id === parent ? { ...each, replies: [...(each.replies ?? []), made] } : each,
            )
          : [...now, made],
      );
    };
    return (
      <CommentThread
        label="Comments on INV-2087"
        className="max-w-xl"
        me={{ name: "Nancy Parker" }}
        comments={comments}
        composer={({ kind, comment: about, label, close }) => (
          <MessageBox
            key={label}
            label={label}
            placeholder={kind === "reply" ? "Write a reply" : "Write a comment"}
            submitLabel={kind === "reply" ? "Reply" : "Comment"}
            mentions={sources}
            autoFocus={kind !== "new"}
            onCancel={kind === "new" ? undefined : close}
            onSend={async (message) => {
              await add(message, about?.id);
              close();
            }}
          />
        )}
      />
    );
  },
  play: async () => {
    await userEvent.click(await screen.findByRole("button", { name: "Reply to Diana Weatherby" }));
    const reply = await box("Reply to Diana Weatherby");
    await waitFor(() => expect(reply).toHaveFocus());
    await userEvent.keyboard("They pay on Friday.");
    await userEvent.click(screen.getByRole("button", { name: "Reply" }));
    await expect(
      await screen.findByRole("article", { name: "Comment by Nancy Parker" }, { timeout: 3000 }),
    ).toHaveTextContent("They pay on Friday.");
    await settled();
  },
});

const comment = (id: string, name: string, text: RichText, ago = 0): CommentData => ({
  id,
  author: { name },
  date: new Date(Date.now() - ago * 60_000),
  text: "",
  content: <RichTextView value={text} size="sm" me="nancy" mentionDetails={details} />,
});
