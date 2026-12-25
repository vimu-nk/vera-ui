/** Stands in for a server that takes a moment. */
export const wait = (ms = 400) => new Promise<void>((done) => setTimeout(done, ms));
