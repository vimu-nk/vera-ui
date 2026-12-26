import { ImageBroken } from "@phosphor-icons/react";
import { type NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { Button, Icon, PreviewCard, Spinner } from "@vera-ui/react";
import { cn, useWords } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import type { Live } from "../lib/extensions";
import { mentionOf, safePicture } from "../lib/rich-text";
import { useStore } from "../lib/store";
import { mentionLook } from "../mention/mention-chip";
import { richTextEditorWords } from "../words";

const chosen = "outline-2 outline-offset-1 outline-focus";

/** A name while people write. It does not lead anywhere, so a click only selects it. */
export function MentionNode({ node, extension, selected }: NodeViewProps): ReactElement {
  const live = extension.options.live as Live | null;
  const mention = mentionOf({ type: "mention", attrs: node.attrs });
  const details = live
    ?.mentions()
    .find((source) => source.trigger === mention.trigger)
    ?.details?.(mention);
  const chip = (
    <span className={cn(mentionLook, "cursor-default", selected && chosen)}>
      {mention.trigger}
      {mention.label}
    </span>
  );
  return (
    <NodeViewWrapper as="span" className="inline">
      {details ? <PreviewCard content={details}>{chip}</PreviewCard> : chip}
    </NodeViewWrapper>
  );
}

/** A blank that your app fills in later. */
export function FieldNode({ node, selected }: NodeViewProps): ReactElement {
  return (
    <NodeViewWrapper as="span" className="inline">
      <span className={cn("vera-rich-field", selected && chosen)}>{String(node.attrs.label)}</span>
    </NodeViewWrapper>
  );
}

export function PictureNode({
  node,
  extension,
  selected,
  deleteNode,
  editor,
  getPos,
}: NodeViewProps): ReactElement {
  const words = useWords("richTextEditor", richTextEditorWords);
  const live = extension.options.live as Live;
  const uploads = useStore(live.uploads.all);
  const id = node.attrs.pending as string | null;
  const upload = id ? uploads.get(id) : undefined;
  const src = upload?.preview ?? safePicture(node.attrs.src);
  const alt = String(node.attrs.alt ?? "");
  const choose = () => {
    const at = getPos();
    if (at !== undefined && editor.isEditable) editor.commands.setNodeSelection(at);
  };
  return (
    <NodeViewWrapper data-drag-handle="" data-size={node.attrs.size} className="vera-rich-picture">
      {src ? (
        // biome-ignore lint/a11y/useKeyWithClickEvents: the arrow keys choose it too
        <img
          src={src}
          alt={alt}
          onClick={choose}
          className={cn(
            "transition-opacity duration-moderate-01",
            selected && "outline-3 outline-offset-2 outline-focus",
            upload && "opacity-50",
          )}
        />
      ) : (
        <span className="flex items-center gap-2 p-4 type-body-01 text-text-secondary">
          <Icon icon={ImageBroken} /> {words.noPicture}
        </span>
      )}
      {upload && (
        <span
          contentEditable={false}
          className="absolute inset-x-2 bottom-2 flex w-fit max-w-[calc(100%-1rem)] flex-wrap items-center gap-2 rounded-control border border-border-subtle-01 bg-layer-overlay px-2 py-1 type-body-compact-01 text-text-primary shadow-overlay"
        >
          {upload.state === "busy" ? (
            <>
              <Spinner size="sm" label={words.uploading} /> {words.uploadingFile(upload.file.name)}
            </>
          ) : (
            <>
              <span role="alert">{words.notUploaded}</span>
              <Button size="sm" variant="secondary" onClick={() => id && live.retry(id)}>
                {words.tryAgain}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => deleteNode()}>
                {words.remove}
              </Button>
            </>
          )}
        </span>
      )}
    </NodeViewWrapper>
  );
}
