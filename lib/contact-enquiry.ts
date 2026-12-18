export type ContactEnquiry = { name: string; phone: string; message: string };

export function validateEnquiry(input: unknown): ContactEnquiry | { error: string } {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Enter your name, phone number and message." };
  }
  const data = input as Record<string, unknown>;
  const field = (v: unknown) => typeof v === "string" ? v.trim() : "";
  const name = field(data.name);
  const message = field(data.message);
  const number = field(data.phone);
  if (!name || name.length > 100 || /[\p{Cc}]/u.test(name)) {
    return { error: "Enter your full name (up to 100 characters)." };
  }
  const digits = number.replace(/[\s().-]/g, "");
  const indian = digits.match(/^(?:\+?91|0)?([6-9]\d{9})$/);
  const phone = indian ? "+91" + indian[1] : digits;
  if (number.length > 30 || !/^\+[1-9]\d{7,14}$/.test(phone) || (phone.startsWith("+91") && !indian)) {
    return { error: "Enter a 10-digit Indian mobile number or include your international dialling code, such as +44." };
  }
  if (!message || message.length > 2000 || /\p{Cc}/u.test(message.replace(/[\r\n\t]/g, ""))) {
    return { error: "Enter your travel plans in up to 2,000 characters." };
  }
  return { name, phone, message };
}

// Read a bounded body even when the sender omits Content-Length.
export async function readEnquiry(request: Request) {
  const limit = 16384;
  const invalid = { error: "Invalid enquiry. Check the form and try again." };
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json"
      || Number(request.headers.get("content-length")) > limit || !request.body) return invalid;
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let text = "", size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return invalid;
      }
      text += decoder.decode(value, { stream: true });
    }
    return validateEnquiry(JSON.parse(text + decoder.decode()));
  } catch {
    return invalid;
  } finally {
    reader.releaseLock();
  }
}
