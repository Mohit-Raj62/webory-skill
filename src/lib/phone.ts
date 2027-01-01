export function formatPhoneWithStdCode(value: string): string {
  const trimmed = value.trimStart();
  if (!trimmed) return "";
  if (trimmed.startsWith("+")) return value;
  const digitsOnly = trimmed.replace(/\D/g, "");
  return digitsOnly ? `+91 ${digitsOnly}` : "";
}
