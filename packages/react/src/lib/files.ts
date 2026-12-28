import {
  FileArchive,
  FileAudio,
  File as FileIcon,
  FileImage,
  FilePdf,
  FilePpt,
  FileText,
  FileVideo,
  FileXls,
} from "@phosphor-icons/react";
import type { IconComponent } from "../icon/icon";

const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg|bmp)$/i;

export function isImage(file: { name: string; type?: string }): boolean {
  return file.type ? file.type.startsWith("image/") : IMAGE.test(file.name);
}

/** The icon for a file, from its type or, when that is missing, its ending. */
export function iconFor(file: { name: string; type?: string }): IconComponent {
  const { name, type = "" } = file;
  if (isImage(file)) return FileImage;
  if (type === "application/pdf" || /\.pdf$/i.test(name)) return FilePdf;
  if (/\.(xlsx?|csv|ods)$/i.test(name)) return FileXls;
  if (/\.(pptx?|odp)$/i.test(name)) return FilePpt;
  if (type.startsWith("video/") || /\.(mp4|mov|webm|avi)$/i.test(name)) return FileVideo;
  if (type.startsWith("audio/") || /\.(mp3|wav|m4a|ogg)$/i.test(name)) return FileAudio;
  if (/\.(zip|rar|7z|tar|gz)$/i.test(name)) return FileArchive;
  if (type.startsWith("text/") || /\.(txt|docx?|odt|md|rtf)$/i.test(name)) return FileText;
  return FileIcon;
}

/**
 * Bytes as people read them: "820 KB", "2.4 MB". Give the `limit` they are compared with, if any:
 * one set as `25 * 1024 * 1024` then reads "25 MB", and sizes beside it are counted the same way.
 */
export function formatBytes(bytes: number, limit?: number): string {
  const units = ["bytes", "KB", "MB", "GB"];
  const step = limit && limit % 1024 === 0 ? 1024 : 1000;
  let size = bytes;
  let unit = 0;
  while (size >= step && unit < units.length - 1) {
    size /= step;
    unit += 1;
  }
  if (unit === 0) return `${size} ${size === 1 ? "byte" : "bytes"}`;
  return `${size.toFixed(size < 10 ? 1 : 0)} ${units[unit]}`;
}
