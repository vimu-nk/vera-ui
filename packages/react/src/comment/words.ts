export const commentWords = {
  // The box to write in.
  comment: "Comment",
  placeholder: "Write a comment",
  replyPlaceholder: "Write a reply",
  submit: "Comment",
  save: "Save",
  cancel: "Cancel",
  failed: "It didn't send. Your text is still here, so you can try again.",

  // One comment.
  by: (person: string) => `Comment by ${person}`,
  sending: "Sending",
  /** After the time, when somebody changed it later. */
  edited: "Edited",
  notSent: "Didn't send",
  tryAgain: "Try Again",
  reply: "Reply",
  replyTo: (person: string) => `Reply to ${person}`,
  edit: "Edit Comment",
  delete: "Delete Comment",
  deleteTitle: "Delete This Comment?",
  deleteConfirm: "Delete",

  // Read out after a change.
  saved: "Comment saved.",
  deleted: "Comment deleted.",
};
