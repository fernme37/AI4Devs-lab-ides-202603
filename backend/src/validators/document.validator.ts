import { z } from 'zod';

/** Maximum decoded file size (10 MiB) for base64 document uploads. */
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

/**
 * Validates document metadata and base64 file content.
 */
export const createDocumentSchema = z.object({
  fileName: z.string().trim().min(1, 'File name is required.').max(255),
  fileBase64: z
    .string()
    .min(1, 'File content is required.')
    .refine((b64) => {
      let buf: Buffer;
      try {
        buf = Buffer.from(b64, 'base64');
      } catch {
        return false;
      }
      return buf.length > 0 && buf.length <= MAX_DOCUMENT_BYTES;
    }, `File must be valid base64 and at most ${MAX_DOCUMENT_BYTES} bytes when decoded.`),
});

export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
