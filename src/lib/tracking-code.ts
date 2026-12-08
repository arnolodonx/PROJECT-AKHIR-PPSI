export const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

const BODY_PATTERN = new RegExp(`^[${CROCKFORD_ALPHABET}]{12}$`);

export function stripTrackingCode(input: string): string {
  return input.toUpperCase().replace(/[^0-9A-Z]/g, "");
}

/**
 * Memformat input pengguna menjadi pola LK-XXXX-XXXX-XXXX secara toleran
 * terhadap huruf kecil, spasi, maupun tanda hubung saat mengetik atau menempel.
 */
export function formatTrackingCodeInput(input: string): string {
  const cleaned = stripTrackingCode(input);
  if (!cleaned) return "";

  if (cleaned === "L") {
    return "L";
  }

  let body: string;
  if (cleaned.startsWith("LK")) {
    body = cleaned.slice(2, 14);
    if (!body) return "LK";
  } else {
    body = cleaned.slice(0, 12);
  }

  const groups: string[] = [];
  for (let i = 0; i < body.length; i += 4) {
    groups.push(body.slice(i, i + 4));
  }

  return `LK-${groups.join("-")}`;
}

export function isValidTrackingCodeFormat(input: string): boolean {
  const cleaned = stripTrackingCode(input);
  if (cleaned.length !== 14 || !cleaned.startsWith("LK")) {
    return false;
  }
  const body = cleaned.slice(2);
  return BODY_PATTERN.test(body);
}
