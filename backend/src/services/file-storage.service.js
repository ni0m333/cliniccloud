import { localFileStorageProvider } from '../storage/local-file-storage.provider.js';

// Cloud Note:
// Esta variable representa el contrato de almacenamiento del sistema.
// En produccion puede apuntar a un provider S3 o Azure Blob con los mismos
// metodos savePdf/readPdf, manteniendo intactos servicios y controladores.
const storageProvider = localFileStorageProvider;

export const fileStorageService = {
  saveMedicalPdf(file) {
    return storageProvider.savePdf(file);
  },

  readMedicalPdf(storagePath) {
    return storageProvider.readPdf(storagePath);
  },

  saveResultPdf(file) {
    return storageProvider.savePdf(file);
  },

  readResultPdf(storagePath) {
    return storageProvider.readPdf(storagePath);
  },
};