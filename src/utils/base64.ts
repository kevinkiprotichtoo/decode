/**
 * Base64 encoding/decoding utility
 */
export class Base64 {
    static encode(str: string): string {
        return Buffer.from(str, 'utf-8').toString('base64');
    }

    static decode(str: string): string {
        return Buffer.from(str, 'base64').toString('utf-8');
    }
}

export default Base64;
