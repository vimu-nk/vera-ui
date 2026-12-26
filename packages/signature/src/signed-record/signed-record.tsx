import { CaretDown, ProhibitInset } from "@phosphor-icons/react";
import { Icon, Lozenge, RelativeTime } from "@vera-ui/react";
import { cn, useWords } from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useId, useState } from "react";
import type { SignatureValue } from "../lib/signature";
import { SignatureImage } from "../lib/signature-image";
import { signatureWords } from "../words";

/** What is kept of a signature: the mark, who made it, when, and the words they agreed to. */
export interface SignRecord {
  /** Left out when they declined. */
  signature?: SignatureValue;
  name: string;
  /** "Store Keeper", "Lansdowne Traders". */
  role?: string;
  /** UTC text from your server: "2026-12-23T09:42:00Z". */
  signedAt: string;
  /** The exact words that were on screen. */
  statement: string;
  /** True when they said no. */
  declined?: boolean;
  /** Why they said no. */
  reason?: string;
}

export interface SignedRecordProps {
  /** What `onSign` gave you, as you saved it. */
  record: SignRecord;
  /** `compact` is one line, for lists and for several signatures on one document. */
  variant?: "full" | "compact";
  /** Shows the time as it was in this place: "America/New_York". @default the person's own */
  timeZone?: string;
  /** More to keep with it, such as a document number: { label: "Order", value: "PO-2281" }. */
  facts?: readonly { label: string; value: ReactNode }[];
  /** Writes the signature once when it appears, right after somebody signed. */
  play?: boolean;
  className?: string;
}

/**
 * Shows that something was signed: the mark on its line, the name in print, the exact time with its
 * offset, and the words that were agreed to. It prints in black. It is a record of what happened in
 * your app, not a certified digital signature.
 */
export function SignedRecord({
  record,
  variant = "full",
  timeZone,
  facts = [],
  play = false,
  className,
}: SignedRecordProps): ReactElement {
  const words = useWords("signature", signatureWords);
  const { signature, name, role, signedAt, statement, declined = false, reason } = record;
  const mark = declined ? (
    <Icon icon={ProhibitInset} size="lg" className="text-support-danger-icon" />
  ) : (
    signature && (
      <SignatureImage
        value={signature}
        label={words.signatureOf(name)}
        play={play}
        className="h-full"
      />
    )
  );
  if (variant === "compact")
    return (
      <div
        data-vera-signed=""
        className={cn("flex min-w-0 items-center gap-4 break-inside-avoid", className)}
      >
        <div className="flex h-9 w-28 shrink-0 items-center border-b border-border-strong-01 pb-1 text-text-primary">
          {mark}
        </div>
        <div className="min-w-0 flex-1">
          <p className="m-0 truncate type-body-compact-01 font-medium text-text-primary">{name}</p>
          {role && <p className="m-0 truncate type-helper-01 text-text-secondary">{role}</p>}
        </div>
        <div className="shrink-0 text-end type-helper-01 text-text-secondary">
          {declined && <Lozenge tone="danger">{words.declined}</Lozenge>}
          <RelativeTime date={signedAt} timeZone={timeZone} className="block print:hidden" />
          <span className="hidden print:block">
            <RelativeTime date={signedAt} timeZone={timeZone} format="exact" interactive={false} />
          </span>
        </div>
      </div>
    );
  return (
    <article
      data-vera-signed=""
      aria-label={declined ? words.declinedBy(name) : words.signedBy(name)}
      className={cn(
        "flex w-full min-w-0 break-inside-avoid flex-col rounded-container border border-border-subtle-01 bg-layer-01",
        className,
      )}
    >
      <div className="flex flex-col gap-3 p-5">
        {declined ? (
          <div className="flex items-start gap-3">
            {mark}
            <div className="min-w-0">
              <p className="m-0 type-heading-01 text-text-primary">{words.declined}</p>
              {reason && (
                <p className="mt-1 mb-0 type-body-01 break-words text-text-primary">{reason}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="h-20 border-b border-border-strong-01 pb-2 text-text-primary">{mark}</div>
        )}
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <p className="m-0 min-w-0 type-body-01 text-text-secondary">
            <span className="font-semibold text-text-primary">{name}</span>
            {role && `, ${role}`}
          </p>
          <p className="m-0 type-body-01 text-text-secondary">
            <RelativeTime date={signedAt} timeZone={timeZone} format="exact" />
          </p>
        </div>
        {facts.length > 0 && (
          <dl className="m-0 flex flex-wrap gap-x-6 gap-y-1 type-body-01">
            {facts.map((fact) => (
              <div key={fact.label} className="flex gap-2">
                <dt className="text-text-secondary">{fact.label}</dt>
                <dd className="m-0 font-medium text-text-primary">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <Statement declined={declined}>{statement}</Statement>
    </article>
  );
}

/** Folded, because most readers only want the name. On paper it is always open. */
function Statement({ declined, children }: { declined: boolean; children: string }): ReactElement {
  const words = useWords("signature", signatureWords);
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-t border-border-subtle-01">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-b-container px-5 py-2.5 text-start type-body-compact-01 font-medium text-text-secondary outline-none transition-colors duration-fast-02 hover:bg-layer-01-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus print:pb-1"
      >
        {declined ? words.whatWasAsked : words.whatWasAgreed}
        <Icon
          icon={CaretDown}
          size="sm"
          className={cn(
            "transition-transform duration-moderate-01 ease-productive-standard reduced-motion:transition-none print:hidden",
            open && "rotate-180",
          )}
        />
      </button>
      <div
        id={id}
        className={cn(
          "grid transition-[grid-template-rows,visibility] duration-moderate-01 ease-productive-standard reduced-motion:transition-none print:visible print:grid-rows-[1fr]",
          open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <p className="m-0 px-5 pb-4 type-body-01 break-words whitespace-pre-line text-text-primary">
            {children}
          </p>
        </div>
      </div>
    </div>
  );
}
