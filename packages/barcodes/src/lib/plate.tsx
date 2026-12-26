import { Check, CopySimple, DownloadSimple, WarningCircle } from "@phosphor-icons/react";
import { announce, Icon, IconButton, MenuButton, MenuItem } from "@vera-ui/react";
import { cn, useWords } from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, type RefObject, useEffect, useState } from "react";
import { codeWords } from "../words";
import { fileName, pngBlob, saveFile, svgText } from "./picture";

/** White paper under a code, in both themes, with what it says and what people can do with it. */
export function Plate({
  code,
  name,
  caption,
  actions,
  problem,
  width,
  className,
  children,
}: {
  code: RefObject<SVGSVGElement | null>;
  /** Names the downloaded file. */
  name: string;
  caption?: ReactNode;
  actions: boolean;
  /** Said instead of the code when it cannot be drawn. */
  problem?: string;
  width?: number;
  className?: string;
  children: ReactNode;
}): ReactElement {
  if (problem)
    return (
      <div
        style={width ? { maxWidth: Math.max(width, 200) } : undefined}
        className={cn(
          "flex w-fit max-w-full items-start gap-2 rounded-container border border-border-subtle-01 border-dashed p-4 type-body-01 text-text-secondary",
          className,
        )}
      >
        <Icon
          icon={WarningCircle}
          weight="fill"
          size="sm"
          className="mt-0.5 shrink-0 text-support-danger-icon"
        />
        <span>{problem}</span>
      </div>
    );
  return (
    <figure className={cn("m-0 flex w-fit max-w-full flex-col", className)}>
      <div className="overflow-hidden rounded-container border border-border-subtle-01 bg-white p-1">
        {children}
      </div>
      {(caption || actions) && (
        <figcaption className="mt-1.5 flex min-h-8 items-center gap-1">
          <span className="min-w-0 flex-1 type-helper-01 break-words text-text-secondary">
            {caption}
          </span>
          {actions && <Actions code={code} name={name} />}
        </figcaption>
      )}
    </figure>
  );
}

function Actions({
  code,
  name,
}: {
  code: RefObject<SVGSVGElement | null>;
  name: string;
}): ReactElement {
  const words = useWords("codes", codeWords);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    const svg = code.current;
    if (!svg) return;
    try {
      // Safari only allows it when the promise itself is handed over within the press.
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob(svg) })]);
      setCopied(true);
      announce(words.pictureCopied);
    } catch {
      announce(words.notCopied, "assertive");
    }
  };
  const save = async (kind: "png" | "svg") => {
    const svg = code.current;
    if (!svg) return;
    const blob =
      kind === "png"
        ? await pngBlob(svg)
        : new Blob([await svgText(svg)], { type: "image/svg+xml" });
    saveFile(blob, `${fileName(name)}.${kind}`);
  };
  return (
    <span className="-me-1 flex shrink-0 items-center">
      <IconButton
        variant="ghost"
        size="sm"
        icon={copied ? Check : CopySimple}
        label={copied ? words.copied : words.copyPicture}
        onClick={copy}
      />
      <MenuButton
        variant="ghost"
        size="sm"
        label={
          <>
            <Icon icon={DownloadSimple} />
            <span className="sr-only">{words.download}</span>
          </>
        }
        align="end"
      >
        <MenuItem onClick={() => save("png")}>{words.png}</MenuItem>
        <MenuItem onClick={() => save("svg")}>{words.svg}</MenuItem>
      </MenuButton>
    </span>
  );
}
