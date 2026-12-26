import { WarningCircle } from "@phosphor-icons/react";
import {
  announce,
  Button,
  Checkbox,
  Field,
  Icon,
  SectionMessage,
  TextArea,
  TextInput,
  useFormat,
} from "@vera-ui/react";
import { cn, folding, useWords } from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useId, useRef, useState } from "react";
import { checkSignature, type SignatureValue } from "../lib/signature";
import { SignaturePad, type SignatureWay } from "../signature-pad/signature-pad";
import {
  SignedRecord,
  type SignedRecordProps,
  type SignRecord,
} from "../signed-record/signed-record";
import { signatureWords } from "../words";

export interface SignOffProps {
  /** In Title Case: "Receive the Goods". */
  title: string;
  /** The exact words that people sign. They are kept with the signature. */
  statement: string;
  /** More above the statement, such as a summary of the order. Not kept with the signature. */
  children?: ReactNode;
  /** The words beside the checkbox. @default "I have read this and I agree." */
  consent?: string;
  /** Who signs, when the app knows. People can still correct it. */
  defaultName?: string;
  /** Their role or company, when the app knows. */
  defaultRole?: string;
  /** Asks for a role or a company as well, under this label: "Company". */
  roleLabel?: string;
  /** How people can sign. Both, unless your rules forbid one. */
  ways?: readonly SignatureWay[];
  /**
   * Saves it. Give back the record from your server, and its time counts instead of the clock of
   * this device. Throw to show that it was not saved: nothing that people entered is lost.
   */
  onSign: (record: SignRecord) => Promise<SignRecord | undefined> | SignRecord | undefined;
  /** People can say no, and why. Without it there is no Decline button. */
  onDecline?: (record: SignRecord) => Promise<SignRecord | undefined> | SignRecord | undefined;
  /** An earlier result: it then shows the record. */
  record?: SignRecord | null;
  /** Goes to the Signed Record. */
  timeZone?: SignedRecordProps["timeZone"];
  /** @default "Sign" */
  signLabel?: string;
  /** @default 2 */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

type Problems = {
  consent?: string;
  name?: string;
  role?: string;
  signature?: string;
  reason?: string;
};

/**
 * The whole step of signing: the words, a clear yes, the name and the mark. When it is saved, the
 * form turns into the record. Saying no is as easy as saying yes, and keeps the reason.
 */
export function SignOff({
  title,
  statement,
  children,
  consent,
  defaultName = "",
  defaultRole = "",
  roleLabel,
  ways,
  onSign,
  onDecline,
  record = null,
  timeZone,
  signLabel,
  headingLevel = 2,
  className,
}: SignOffProps): ReactElement {
  const settings = useFormat();
  const words = useWords("signature", signatureWords);
  const [done, setDone] = useState<SignRecord | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [name, setName] = useState(defaultName);
  const [role, setRole] = useState(defaultRole);
  const [signature, setSignature] = useState<SignatureValue | null>(null);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const [problems, setProblems] = useState<Problems>({});
  const [saving, setSaving] = useState<"sign" | "decline" | null>(null);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLElement>(null);
  const consentId = useId();
  const Heading = `h${headingLevel}` as "h2";
  const shown = record ?? done;

  const solve = (key: keyof Problems) =>
    setProblems((before) => (before[key] ? { ...before, [key]: undefined } : before));
  const stop = (found: Problems): boolean => {
    setProblems(found);
    if (!Object.values(found).some(Boolean)) return false;
    // The first thing to correct gets the cursor.
    requestAnimationFrame(() =>
      box.current
        ?.querySelector<HTMLElement>(
          "[data-problem] :is(input:not([type=hidden]),textarea,button,[role=checkbox]), input[aria-invalid=true], textarea[aria-invalid=true]",
        )
        ?.focus(),
    );
    return true;
  };
  const save = async (
    way: "sign" | "decline",
    send: (record: SignRecord) => Promise<SignRecord | undefined> | SignRecord | undefined,
    made: SignRecord,
  ) => {
    setSaving(way);
    setFailed(false);
    try {
      setDone((await send(made)) ?? made);
      announce(way === "sign" ? words.signedBy(made.name) : words.declined);
    } catch {
      setFailed(true);
    } finally {
      setSaving(null);
    }
  };
  const who = () => ({
    name: name.trim(),
    role: role.trim() || undefined,
    statement,
    signedAt: new Date().toISOString(),
  });
  const noName = name.trim() ? undefined : words.enterName;

  const sign = () => {
    if (
      stop({
        consent: agreed ? undefined : words.checkToSign,
        name: noName,
        role: roleLabel && !role.trim() ? words.enterRole(roleLabel) : undefined,
        // Without a name there is nothing to type yet, and one message is enough.
        signature:
          noName && signature?.kind !== "drawn"
            ? undefined
            : (checkSignature(signature, settings) ?? undefined),
      }) ||
      !signature
    )
      return;
    save("sign", onSign, { ...who(), signature });
  };
  const decline = () => {
    if (!onDecline) return;
    if (stop({ name: noName, reason: reason.trim() ? undefined : words.sayWhy })) return;
    save("decline", onDecline, { ...who(), declined: true, reason: reason.trim() });
  };

  if (shown)
    return (
      <section
        aria-label={title}
        className={cn(
          "flex w-full animate-enter flex-col gap-3 reduced-motion:animate-none",
          className,
        )}
      >
        <Heading className="m-0 type-heading-02 text-text-primary">{title}</Heading>
        <SignedRecord record={shown} timeZone={timeZone} play={done !== null} />
      </section>
    );
  return (
    <section
      ref={box}
      aria-label={title}
      className={cn(
        "@container flex w-full min-w-0 flex-col rounded-container border border-border-subtle-01 bg-layer-01",
        className,
      )}
    >
      <div className="flex flex-col gap-5 p-5">
        <div className="flex flex-col gap-2">
          <Heading className="m-0 type-heading-02 text-text-primary">{title}</Heading>
          {children}
          <p className="m-0 max-w-prose type-body-01 whitespace-pre-line text-text-primary">
            {statement}
          </p>
        </div>
        <div className={cn(folding(declining))} inert={declining}>
          <div className="-m-1 min-h-0 overflow-hidden p-1">
            <div data-problem={problems.consent ? "" : undefined} className="flex flex-col gap-1">
              <Checkbox
                label={consent ?? words.consent}
                checked={agreed}
                aria-invalid={problems.consent ? true : undefined}
                aria-describedby={problems.consent ? consentId : undefined}
                onCheckedChange={(next) => {
                  setAgreed(next);
                  solve("consent");
                }}
              />
              {problems.consent && <Wrong id={consentId}>{problems.consent}</Wrong>}
            </div>
          </div>
        </div>
        <div className={cn("grid gap-4", roleLabel && "@lg:grid-cols-2")}>
          <Field label={words.fullName} required error={problems.name}>
            <TextInput
              autoComplete="name"
              value={name}
              onChange={(event) => {
                setName(event.currentTarget.value);
                solve("name");
              }}
            />
          </Field>
          {roleLabel && (
            <Field label={roleLabel} required={!declining} error={problems.role}>
              <TextInput
                value={role}
                onChange={(event) => {
                  setRole(event.currentTarget.value);
                  solve("role");
                }}
              />
            </Field>
          )}
        </div>
        <div className={cn(folding(declining))} inert={declining}>
          <div className="-m-1 min-h-0 overflow-hidden p-1">
            <div
              data-problem={problems.signature ? "" : undefined}
              className="flex flex-col gap-1.5"
            >
              <SignaturePad
                value={signature}
                signer={name}
                ways={ways}
                invalid={Boolean(problems.signature)}
                onValueChange={(next) => {
                  setSignature(next);
                  solve("signature");
                }}
              />
              {problems.signature && <Wrong>{problems.signature}</Wrong>}
            </div>
          </div>
        </div>
        {onDecline && (
          <div className={cn("-mt-5", folding(!declining))} inert={!declining}>
            <div className="-m-1 min-h-0 overflow-hidden p-1">
              <Field label={words.whyNot} required error={problems.reason}>
                <TextArea
                  value={reason}
                  onChange={(event) => {
                    setReason(event.currentTarget.value);
                    solve("reason");
                  }}
                />
              </Field>
            </div>
          </div>
        )}
        {failed && (
          <SectionMessage tone="danger" title={words.notSaved} headingLevel={3}>
            {words.notSavedText}
          </SectionMessage>
        )}
      </div>
      <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border-subtle-01 px-5 py-3">
        {onDecline && (
          <Button
            variant="ghost"
            disabled={saving !== null}
            onClick={() => {
              setDeclining(!declining);
              setProblems({});
              setFailed(false);
            }}
          >
            {declining ? words.backToSigning : words.decline}
          </Button>
        )}
        {declining ? (
          <Button variant="danger" loading={saving === "decline"} onClick={decline}>
            {words.declineToSign}
          </Button>
        ) : (
          <Button loading={saving === "sign"} onClick={sign}>
            {signLabel ?? words.sign}
          </Button>
        )}
      </footer>
    </section>
  );
}

function Wrong({ id, children }: { id?: string; children: ReactNode }): ReactElement {
  return (
    <p
      id={id}
      role="alert"
      className="m-0 flex items-start gap-1.5 type-helper-01 text-field-error"
    >
      <Icon
        icon={WarningCircle}
        size="sm"
        weight="fill"
        className="mt-px shrink-0 text-field-error-icon"
      />
      <span>{children}</span>
    </p>
  );
}
