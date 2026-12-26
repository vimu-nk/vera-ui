import { Scan } from "@phosphor-icons/react";
import {
  announce,
  Dialog,
  DialogContent,
  IconButton,
  InlineMessage,
  TextInput,
  type TextInputProps,
  useDialog,
} from "@vera-ui/react";
import { cn, useWords } from "@vera-ui/react/kit";
import { type ReactElement, useRef, useState } from "react";
import { CodeScanner, type CodeScannerProps } from "../code-scanner/code-scanner";
import type { CodeKind } from "../lib/kinds";
import { type ScannedCode, scanned } from "../lib/reader";
import { scanFieldWords } from "../words";
import { Burst } from "./handheld";

export interface ScanFieldProps
  extends Omit<
    TextInputProps,
    "value" | "defaultValue" | "onChange" | "onValueChange" | "endSlot" | "type"
  > {
  value?: string;
  /** @default "" */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Runs for a whole code: from the camera, from a handheld scanner, or typed with Enter. */
  onScan?: (code: ScannedCode) => void;
  /** Says in a sentence why a code does not fit here, or gives nothing when it does. */
  check?: (value: string) => string | null | undefined;
  /** Only these kinds of code. @default all */
  kinds?: readonly CodeKind[];
  /** Empties the field after each scan, ready for the next one. */
  clearOnScan?: boolean;
  /** Names the camera window, in Title Case. @default "Scan a Code" */
  scanLabel?: string;
  /** Another picture instead of the device's own camera. */
  source?: CodeScannerProps["source"];
}

/**
 * A field for a code that people scan or type. The button opens the camera. A handheld scanner
 * works as soon as the cursor is in the field: it replaces what was there, and it never sends the
 * form by accident. Put it in a Field for its label.
 */
export function ScanField({
  value,
  defaultValue = "",
  onValueChange,
  onScan,
  check,
  kinds,
  clearOnScan = false,
  scanLabel: givenLabel,
  source,
  className,
  inputClassName,
  disabled,
  readOnly,
  onKeyDown,
  ...rest
}: ScanFieldProps): ReactElement {
  const words = useWords("scanField", scanFieldWords);
  const scanLabel = givenLabel ?? words.scan;
  const [own, setOwn] = useState(defaultValue);
  const text = value ?? own;
  const [problem, setProblem] = useState<string | null>(null);
  const [flash, setFlash] = useState(false);
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const [burst] = useState(() => new Burst());

  const write = (next: string) => {
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };
  const accept = (code: ScannedCode) => {
    const wrong = check?.(code.value) ?? null;
    setProblem(wrong);
    if (wrong) {
      // It stays in the field, so people see what came in.
      write(code.value);
      announce(wrong, "assertive");
      input.current?.select();
      return;
    }
    write(clearOnScan ? "" : code.value);
    setFlash(true);
    announce(words.entered(code.value));
    onScan?.(code);
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5">
      <TextInput
        {...rest}
        ref={input}
        value={text}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={problem ? true : undefined}
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        onChange={(event) => {
          setProblem(null);
          write(event.currentTarget.value);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (disabled || readOnly || event.ctrlKey || event.metaKey || event.altKey) return;
          burst.add(event.key, event.timeStamp);
          if (event.key !== "Enter") return;
          // Scanners end with Enter, which would send the form.
          event.preventDefault();
          const scan = burst.take();
          const code = scan ?? event.currentTarget.value.trim();
          if (code) accept(scanned(code, scan ? "handheld" : "typed"));
        }}
        endSlot={
          !disabled &&
          !readOnly && (
            <IconButton
              size="sm"
              icon={Scan}
              label={scanLabel}
              className="-me-1.5"
              onClick={() => setOpen(true)}
            />
          )
        }
        inputClassName={cn("font-mono placeholder:font-sans", inputClassName)}
        className={cn(flash && "animate-flash reduced-motion:animate-none", className)}
        onAnimationEnd={() => setFlash(false)}
      />
      {problem && <InlineMessage state="error">{problem}</InlineMessage>}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title={scanLabel}>
          <OneScan kinds={kinds} check={check} source={source} label={scanLabel} onCode={accept} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Reads one code, shows for a moment that it did, and closes. */
function OneScan({
  label,
  kinds,
  check,
  source,
  onCode,
}: {
  label: string;
  kinds?: readonly CodeKind[];
  check?: ScanFieldProps["check"];
  source?: CodeScannerProps["source"];
  onCode: (code: ScannedCode) => void;
}): ReactElement {
  const { close } = useDialog();
  return (
    <CodeScanner
      label={label}
      kinds={kinds}
      source={source}
      typed={false}
      once
      onScan={(code) => {
        const wrong = check?.(code.value);
        if (wrong) return { tone: "bad", message: wrong };
        setTimeout(() => {
          onCode(code);
          close();
        }, 700);
        return { tone: "good", message: code.value };
      }}
    />
  );
}
