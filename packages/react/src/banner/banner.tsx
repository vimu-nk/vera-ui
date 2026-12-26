import { CheckCircle, WifiSlash } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import { Icon, type IconComponent } from "../icon/icon";
import { CloseButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { useOnlineStatus } from "../lib/online";
import { type Tone, toneIcons, toneNames } from "../lib/tones";
import { useWords } from "../lib/use-words";
import { bannerWords } from "./words";

const TONES: Record<Tone, [string, string]> = {
  neutral: [
    "bg-banner-neutral-background border-banner-neutral-border",
    "text-banner-neutral-icon",
  ],
  info: ["bg-banner-info-background border-banner-info-border", "text-banner-info-icon"],
  success: [
    "bg-banner-success-background border-banner-success-border",
    "text-banner-success-icon",
  ],
  warning: [
    "bg-banner-warning-background border-banner-warning-border",
    "text-banner-warning-icon",
  ],
  danger: ["bg-banner-danger-background border-banner-danger-border", "text-banner-danger-icon"],
  discovery: [
    "bg-banner-discovery-background border-banner-discovery-border",
    "text-banner-discovery-icon",
  ],
};

export interface BannerProps {
  /** @default "info" */
  tone?: Tone;
  /** A short lead in Title Case, shown in bold before the text: "Scheduled Maintenance". */
  title?: string;
  /** One sentence that says what is happening and what to do. */
  children: ReactNode;
  /** One or two buttons or links, such as Upgrade Plan. */
  actions?: ReactNode;
  /** Shows a ✕. Leave it out for critical banners that must stay. */
  onDismiss?: () => void;
  /** Replaces the tone's icon. */
  icon?: IconComponent;
  /** Announce it to screen readers when it appears (danger and warning as alerts). */
  live?: boolean;
  className?: string;
}

/**
 * A message across the top of the app or page, for things that affect everything: planned
 * maintenance, a trial ending, being offline. Show one at a time.
 */
export function Banner({
  tone = "info",
  title,
  children,
  actions,
  onDismiss,
  icon,
  live = false,
  className,
}: BannerProps): ReactElement {
  const words = useWords("banner", bannerWords);
  const tones = useWords("tones", toneNames);
  const [box, iconColor] = TONES[tone];
  const role = live ? (tone === "danger" || tone === "warning" ? "alert" : "status") : "region";
  const Wrapper = role === "region" ? "section" : "div";
  return (
    <Wrapper
      role={role === "region" ? undefined : role}
      aria-label={role === "region" ? (title ?? tones[tone]) : undefined}
      data-tone={tone}
      className={cn(
        "flex w-full items-center gap-3 border-b px-4 py-2 text-banner-neutral-text",
        "type-body-compact-01 animate-enter reduced-motion:animate-none",
        box,
        className,
      )}
    >
      <Icon
        icon={icon ?? toneIcons[tone]}
        size="sm"
        weight="fill"
        className={cn("shrink-0", iconColor)}
      />
      <p className="min-w-0 flex-1">
        <span className="sr-only">{tones[tone]}: </span>
        {title && <strong className="mr-1.5 font-semibold">{title}</strong>}
        {children}
      </p>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      {onDismiss && (
        <CloseButton label={words.dismiss} onClick={onDismiss} className="-my-1 -mr-2" />
      )}
    </Wrapper>
  );
}

export interface OfflineBannerProps {
  /** How many changes are waiting to be sent. */
  pending?: number;
  /** Shows a Try Again button. */
  onRetry?: () => void;
  /** Your own words while offline. */
  children?: ReactNode;
  /** Force a state, for previews and tests. Normally the browser's online status is used. */
  online?: boolean;
  className?: string;
}

/**
 * Appears when the connection drops: "You're offline. 3 changes will be sent when you
 * reconnect." When it returns, it says so for three seconds, then goes away.
 */
export function OfflineBanner({
  pending = 0,
  onRetry,
  children,
  online: forced,
  className,
}: OfflineBannerProps): ReactElement | null {
  const words = useWords("banner", bannerWords);
  const browserOnline = useOnlineStatus();
  const online = forced ?? browserOnline;
  const wasOffline = useRef(false);
  const [back, setBack] = useState(false);
  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      setBack(false);
      return;
    }
    if (!wasOffline.current) return;
    wasOffline.current = false;
    setBack(true);
    const timer = setTimeout(() => setBack(false), 3000);
    return () => clearTimeout(timer);
  }, [online]);

  if (online && !back) return null;
  if (online) {
    return (
      <Banner tone="success" icon={CheckCircle} live className={className}>
        {words.backOnline(pending)}
      </Banner>
    );
  }
  return (
    <Banner
      tone="warning"
      icon={WifiSlash}
      live
      title={words.offline}
      className={className}
      actions={
        onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer type-body-compact-01 font-medium text-link-primary underline-offset-2 hover:underline"
          >
            {words.tryAgain}
          </button>
        ) : undefined
      }
    >
      {children ?? words.offlineText(pending)}
    </Banner>
  );
}
