import { query } from '../db/pool.js';

export const systemService = {
  getHealth() {
    return {
      status: 'ok',
      service: 'cliniccloud-backend',
      timestamp: new Date().toISOString(),
    };
  },

  async checkDatabase() {
    const result = await query('SELECT NOW() AS database_time');

    return {
      status: 'ok',
      databaseTime: result.rows[0].database_time,
    };
  },
};