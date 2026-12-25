/** Callable arguments come from any client. A line break in a header would add headers or a body. */
export const checkMail = (from: unknown, subject: unknown, text: unknown) => {
  if (typeof from !== "string" || from.trim() === "" || /[\r\n]/.test(from)) {
    throw new Error("from must be an address on one line")
  }
  if (typeof subject !== "string" || /[\r\n]/.test(subject)) {
    throw new Error("subject must be one line")
  }
  if (typeof text !== "string") throw new Error("text must be a string")
}
