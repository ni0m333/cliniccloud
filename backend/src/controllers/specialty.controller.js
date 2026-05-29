import { specialtyService } from '../services/specialty.service.js';

export const specialtyController = {
  async list(_req, res, next) {
    try {
      const specialties = await specialtyService.listActive();
      res.status(200).json({ specialties });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const specialty = await specialtyService.create(req.body);
      res.status(201).json({ specialty });
    } catch (error) {
      next(error);
    }
  },
};