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

/** Bytes as people read them: "820 KB", "2.4 MB". */
export function formatBytes(bytes: number): string {
  const units = ["bytes", "KB", "MB", "GB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1000 && unit < units.length - 1) {
    size /= 1000;
    unit += 1;
  }
  if (unit === 0) return `${size} ${size === 1 ? "byte" : "bytes"}`;
  return `${size.toFixed(size < 10 ? 1 : 0)} ${units[unit]}`;
}
