export function redactSecret(value: string, secret: string): string {
  if (!secret) return value;
  return value.split(secret).join("[REDACTED]");
}
