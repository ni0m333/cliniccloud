import { doctorService } from '../services/doctor.service.js';

export const doctorController = {
  async list(req, res, next) {
    try {
      const doctors = await doctorService.list({ specialtyId: req.query.specialtyId });
      res.status(200).json({ doctors });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const doctor = await doctorService.create(req.body);
      res.status(201).json({ doctor });
    } catch (error) {
      next(error);
    }
  },
};