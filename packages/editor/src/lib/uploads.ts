import { Store } from "./store";

/** Sends a picture to your server and gives back its address. */
export type PictureUpload = (file: File) => Promise<string | { src: string; alt?: string }>;

interface Upload {
  file: File;
  /** The picture as it is on this device, shown until it has arrived. */
  preview: string;
  state: "busy" | "failed";
}

/** Pictures on their way to the server. They are in the text already, but not yet in its value. */
export class Uploads {
  readonly all = new Store<ReadonlyMap<string, Upload>>(new Map());
  #count = 0;

  add(file: File): string {
    this.#count += 1;
    const id = `picture-${this.#count}`;
    this.#put(id, { file, preview: URL.createObjectURL(file), state: "busy" });
    return id;
  }
  mark(id: string, state: Upload["state"]): void {
    const upload = this.all.get().get(id);
    if (upload) this.#put(id, { ...upload, state });
  }
  done(id: string): void {
    const upload = this.all.get().get(id);
    if (!upload) return;
    const next = new Map(this.all.get());
    next.delete(id);
    this.all.set(next);
    // The picture from the server takes a moment to appear.
    setTimeout(() => URL.revokeObjectURL(upload.preview), 10_000);
  }
  #put(id: string, upload: Upload) {
    this.all.set(new Map(this.all.get()).set(id, upload));
  }
}
