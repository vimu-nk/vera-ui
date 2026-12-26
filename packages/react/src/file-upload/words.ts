export const fileUploadWords = {
  /** Before the button. */
  drop: "Drag files here or",
  chooseFiles: "Choose Files",
  chooseFile: "Choose File",
  /** Names the list for screen readers. */
  files: "Files",
  uploading: (file: string) => `Uploading ${file}`,
  uploaded: "Uploaded",
  retry: (file: string) => `Retry ${file}`,
  cancel: (file: string) => `Cancel ${file}`,
  remove: (file: string) => `Remove ${file}`,

  // What went wrong with a file.
  failed: "Upload failed. Try again.",
  wrongType: "This file type isn't allowed.",
  tooLarge: (max: string) => `This file is larger than ${max}.`,
  tooMany: (max: number) => `You can add up to ${max} ${max === 1 ? "file" : "files"}.`,

  // Read out after a change.
  wasUploaded: (file: string) => `${file} uploaded.`,
  notUploaded: (file: string, reason: string) => `${file} did not upload. ${reason}`,
  wereAdded: (files: number) => `${files} ${files === 1 ? "file" : "files"} added.`,
  wasRemoved: (file: string) => `${file} removed.`,
};
