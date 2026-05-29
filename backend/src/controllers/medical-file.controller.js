import { medicalFileService } from '../services/medical-file.service.js';

export const medicalFileController = {
  async upload(req, res, next) {
    try {
      const medicalFile = await medicalFileService.uploadForAppointment(
        req.params.appointmentId,
        req.file,
        req.user,
        req.body,
      );
      res.status(201).json({ medicalFile });
    } catch (error) {
      next(error);
    }
  },

  async myFiles(req, res, next) {
    try {
      const medicalFiles = await medicalFileService.listPatientFiles(req.user.id);
      res.status(200).json({ medicalFiles });
    } catch (error) {
      next(error);
    }
  },

  async list(req, res, next) {
    try {
      const medicalFiles = await medicalFileService.listAllFiles();
      res.status(200).json({ medicalFiles });
    } catch (error) {
      next(error);
    }
  },

  async download(req, res, next) {
    try {
      const { medicalFile, fileBuffer } = await medicalFileService.prepareDownload(req.params.id, req.user);

      res.setHeader('Content-Type', medicalFile.mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${medicalFile.originalFileName}"`);
      res.status(200).send(fileBuffer);
    } catch (error) {
      next(error);
    }
  },
};