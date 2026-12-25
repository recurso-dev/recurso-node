import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyWebhookSignature, WEBHOOK_SIGNATURE_HEADER } from '../src/webhooks';

function sign(secret: string, payload: string | Buffer): string {
    return createHmac('sha256', secret).update(payload).digest('hex');
}

describe('verifyWebhookSignature', () => {
    const secret = 'whsec_test_123';
    const payload = '{"id":"evt_1","type":"invoice.paid"}';
    const sig = sign(secret, payload);

    it('exports the canonical header name', () => {
        expect(WEBHOOK_SIGNATURE_HEADER).toBe('X-Recurso-Signature');
    });

    it('accepts valid string, Buffer, and uppercase hex signatures', () => {
        expect(verifyWebhookSignature(secret, payload, sig)).toBe(true);
        expect(verifyWebhookSignature(secret, Buffer.from(payload), sig)).toBe(true);
        expect(verifyWebhookSignature(secret, payload, sig.toUpperCase())).toBe(true);
    });

    it('rejects tampered payloads, wrong secrets, empty inputs, and malformed hex', () => {
        expect(verifyWebhookSignature(secret, '{"id":"evt_2"}', sig)).toBe(false);
        expect(verifyWebhookSignature('wrong_secret', payload, sig)).toBe(false);
        expect(verifyWebhookSignature('', payload, sig)).toBe(false);
        expect(verifyWebhookSignature(secret, payload, '')).toBe(false);
        expect(verifyWebhookSignature(secret, payload, 'not-hex')).toBe(false);
        expect(verifyWebhookSignature(secret, payload, 'abc')).toBe(false);
    });
});
