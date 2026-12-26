import {
  ChatCenteredText,
  CheckCircle,
  Info,
  Lightbulb,
  Warning,
  XCircle,
} from "@phosphor-icons/react";
import type { IconComponent } from "../icon/icon";
import { toneWords } from "./tones.words";

/**
 * The six support tones every feedback component shares. Each has one fixed icon, so the
 * meaning never depends on color alone and people learn it once.
 */
export type Tone = "neutral" | "info" | "success" | "warning" | "danger" | "discovery";

export const toneIcons: Record<Tone, IconComponent> = {
  neutral: ChatCenteredText,
  info: Info,
  success: CheckCircle,
  warning: Warning,
  danger: XCircle,
  discovery: Lightbulb,
};

/** Words screen readers hear before a message, because the icon alone says nothing to them. */
export const toneNames: Record<Tone, string> = toneWords;
