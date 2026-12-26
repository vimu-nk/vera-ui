import { PencilLine } from "@phosphor-icons/react";
import {
  announce,
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  Icon,
  InlineMessage,
  useFormat,
} from "@vera-ui/react";
import { cn, useWords } from "@vera-ui/react/kit";
import { type ReactElement, useState } from "react";
import { checkSignature, type SignatureValue } from "../lib/signature";
import { SignatureImage } from "../lib/signature-image";
import { Paper, SignaturePad, type SignatureWay } from "../signature-pad/signature-pad";
import { signatureWords } from "../words";

export interface SignatureFieldProps {
  value?: SignatureValue | null;
  defaultValue?: SignatureValue | null;
  onValueChange?: (value: SignatureValue | null) => void;
  /** Names what is signed, in Title Case: "Driver Signature". */
  label: string;
  /** What the signature stands for, shown while signing: "I received the goods in good order." */
  statement?: string;
  /** How people can sign. Both, unless your rules forbid one. */
  ways?: readonly SignatureWay[];
  /** Sends the signature with a form, as JSON. */
  name?: string;
  /** Marks it as wrong. A Field does this by itself. */
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * One signature among other fields. It takes a single line of the form, and opens a large sheet to
 * sign on, which fills the screen on a phone. Put it in a Field for its label and error.
 */
export function SignatureField({
  value,
  defaultValue = null,
  onValueChange,
  label,
  statement,
  ways,
  name,
  invalid = false,
  disabled = false,
  className,
}: SignatureFieldProps): ReactElement {
  const settings = useFormat();
  const words = useWords("signature", signatureWords);
  const [own, setOwn] = useState(defaultValue);
  const shown = value === undefined ? own : value;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<SignatureValue | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [fresh, setFresh] = useState(false);

  const write = (next: SignatureValue | null) => {
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };
  const start = () => {
    setDraft(null);
    setProblem(null);
    setOpen(true);
  };
  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
      {name && <input type="hidden" name={name} value={shown ? JSON.stringify(shown) : ""} />}
      {shown ? (
        <Paper invalid={invalid} className="h-24">
          <SignatureImage
            value={shown}
            label={label}
            play={fresh}
            className="absolute inset-x-6 top-3 bottom-[16%] h-auto w-[calc(100%-3rem)] text-text-primary"
          />
        </Paper>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={start}
          className={cn(
            "relative flex h-24 w-full cursor-pointer items-center justify-center gap-2 rounded-container border border-input-border border-dashed bg-input-background type-body-compact-01 font-medium text-link-text",
            "transition-colors duration-fast-02 hover:border-input-border-hover hover:bg-input-background-hover",
            "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
            "disabled:cursor-not-allowed disabled:opacity-50",
            invalid && "border-input-border-invalid",
          )}
        >
          <Icon icon={PencilLine} size="md" />
          {words.signHere}
          <span className="sr-only">: {label}</span>
        </button>
      )}
      {shown && !disabled && (
        <div className="flex gap-1">
          <Button size="sm" variant="secondary" onClick={start}>
            {words.signAgain}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              write(null);
              setFresh(false);
              announce(words.removed);
            }}
          >
            {words.remove}
          </Button>
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen} dirty={draft !== null}>
        <DialogContent
          title={label}
          description={statement}
          size="lg"
          footer={
            <>
              <DialogClose render={<Button variant="secondary" />}>{words.cancel}</DialogClose>
              <Button
                onClick={() => {
                  const wrong = checkSignature(draft, settings);
                  setProblem(wrong);
                  if (wrong) return;
                  write(draft);
                  setFresh(true);
                  setDraft(null);
                  setOpen(false);
                }}
              >
                {words.use}
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-2">
            <SignaturePad
              label={label}
              value={draft}
              onValueChange={(next) => {
                setDraft(next);
                setProblem(null);
              }}
              ways={ways}
              invalid={problem !== null}
              padClassName="h-64 max-md:h-[max(11rem,calc(100dvh-16rem))]"
            />
            {problem && <InlineMessage state="error">{problem}</InlineMessage>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
