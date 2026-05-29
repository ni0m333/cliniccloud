import { randomUUID } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

const sanitizeFileName = (fileName) => fileName.replace(/[^a-zA-Z0-9._-]/g, '_');

export const localFileStorageProvider = {
  async savePdf(file) {
    await mkdir(env.storage.uploadDir, { recursive: true });

    const safeOriginalName = sanitizeFileName(file.originalname || 'result.pdf');
    const storedFileName = `${randomUUID()}-${safeOriginalName}`;
    const storagePath = path.join(env.storage.uploadDir, storedFileName);

    await writeFile(storagePath, file.buffer);
    const fileStats = await stat(storagePath);

    return {
      originalFileName: safeOriginalName,
      storedFileName,
      storagePath,
      mimeType: 'application/pdf',
      fileSizeBytes: fileStats.size,
    };
  },

  async readPdf(storagePath) {
    return readFile(storagePath);
  },
};