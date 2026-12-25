import { createHmac, timingSafeEqual } from 'node:crypto';

/** HTTP header carrying the hex-encoded HMAC-SHA256 signature of the raw body. */
export const WEBHOOK_SIGNATURE_HEADER = 'X-Recurso-Signature';

/**
 * Verifies an inbound Recurso webhook signature using constant-time comparison
 * against the hex HMAC-SHA256 digest of the raw request body.
 * Returns `false` if `secret` or `signature` is empty or malformed.
 */
export function verifyWebhookSignature(
    secret: string,
    payload: string | Buffer | Uint8Array,
    signature: string,
): boolean {
    const trimmed = signature.trim();
    if (!secret || !trimmed) return false;
    if (!/^[0-9a-fA-F]+$/.test(trimmed) || trimmed.length % 2 !== 0) return false;
    const got = Buffer.from(trimmed, 'hex');
    const want = createHmac('sha256', secret).update(payload).digest();
    if (got.length !== want.length) return false;
    return timingSafeEqual(got, want);
}
