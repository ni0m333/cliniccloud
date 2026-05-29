import { httpClient } from './httpClient.js';

const buildQuery = (params = {}) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, value);
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : '';
};

export const clinicCloudApi = {
  auth: {
    register(payload) {
      return httpClient.request('/auth/register', { method: 'POST', body: payload });
    },
    login(payload) {
      return httpClient.request('/auth/login', { method: 'POST', body: payload });
    },
    me() {
      return httpClient.request('/auth/me');
    }
  },
  specialties: {
    list() {
      return httpClient.request('/specialties');
    }
  },
  doctors: {
    list(filters = {}) {
      return httpClient.request(`/doctors${buildQuery(filters)}`);
    },
    freeSlots(doctorId, date) {
      return httpClient.request(`/doctors/${doctorId}/free-slots${buildQuery({ date })}`);
    }
  },
  appointments: {
    create(payload) {
      return httpClient.request('/appointments', { method: 'POST', body: payload });
    },
    my() {
      return httpClient.request('/appointments/my');
    },
    all(filters = {}) {
      return httpClient.request(`/appointments${buildQuery(filters)}`);
    },
    updateStatus(id, payload) {
      return httpClient.request(`/appointments/${id}/status`, { method: 'PATCH', body: payload });
    },
    dashboard() {
      return httpClient.request('/admin/dashboard');
    }
  },
  medicalFiles: {
    my() {
      return httpClient.request('/medical-files/my');
    },
    all() {
      return httpClient.request('/medical-files');
    },
    upload(appointmentId, file) {
      const formData = new FormData();
      formData.append('file', file);
      return httpClient.request(`/appointments/${appointmentId}/files`, { method: 'POST', body: formData });
    },
    download(id) {
      return httpClient.download(`/medical-files/${id}/download`);
    }
  }
};