import { clinicAppointmentService } from '../services/clinic-appointment.service.js';

export const clinicAppointmentController = {
  async freeSlots(req, res, next) {
    try {
      const result = await clinicAppointmentService.getFreeSlots(req.params.doctorId, req.query.date);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  },

  async reserve(req, res, next) {
    try {
      const appointment = await clinicAppointmentService.reserve(req.user.id, req.body);
      res.status(201).json({ appointment });
    } catch (error) {
      next(error);
    }
  },

  async myAppointments(req, res, next) {
    try {
      const appointments = await clinicAppointmentService.listPatientAppointments(req.user.id);
      res.status(200).json({ appointments });
    } catch (error) {
      next(error);
    }
  },

  async doctorAgenda(req, res, next) {
    try {
      const appointments = await clinicAppointmentService.listDoctorAgenda(req.user.id, req.query.date);
      res.status(200).json({ appointments });
    } catch (error) {
      next(error);
    }
  },

  async list(req, res, next) {
    try {
      const appointments = await clinicAppointmentService.listAll({
        date: req.query.date,
        status: req.query.status,
      });
      res.status(200).json({ appointments });
    } catch (error) {
      next(error);
    }
  },

  async updateStatus(req, res, next) {
    try {
      const appointment = await clinicAppointmentService.updateStatus(req.params.id, req.body, req.user);
      res.status(200).json({ appointment });
    } catch (error) {
      next(error);
    }
  },

  async dashboard(_req, res, next) {
    try {
      const dashboard = await clinicAppointmentService.getAdminDashboard();
      res.status(200).json({ dashboard });
    } catch (error) {
      next(error);
    }
  },
};