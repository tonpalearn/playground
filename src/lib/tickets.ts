import crypto from "node:crypto";

const TICKET_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateTicketCode() {
  const bytes = crypto.randomBytes(6);
  const chars = Array.from(bytes, (byte) => TICKET_ALPHABET[byte % TICKET_ALPHABET.length]).join("");
  return `BAM-${chars.slice(0, 3)}-${chars.slice(3, 6)}`;
}

export function normalizeTicketCode(value: string | null | undefined) {
  if (!value) return null;
  const upper = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const match = upper.match(/BAM([A-Z0-9]{6})/);
  if (!match) return null;
  const code = match[1];
  return `BAM-${code.slice(0, 3)}-${code.slice(3, 6)}`;
}
