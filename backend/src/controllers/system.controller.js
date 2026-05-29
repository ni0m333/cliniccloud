import { systemService } from '../services/system.service.js';

export const systemController = {
  health(_req, res) {
    res.status(200).json(systemService.getHealth());
  },

  async databaseHealth(_req, res, next) {
    try {
      const health = await systemService.checkDatabase();
      res.status(200).json(health);
    } catch (error) {
      next(error);
    }
  },
};
