import { defineDocs } from "fumadocs-mdx/macro";

const docs = defineDocs({ dir: "content" });

/** The compiled pages, each loaded when somebody opens it. */
export const content = docs.client();
