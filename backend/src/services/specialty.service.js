import { specialtyRepository } from '../repositories/specialty.repository.js';
import { AppError } from '../utils/app-error.js';

const slugify = (value) => value
  .trim()
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

const validateRequiredString = (value, fieldName) => {
  if (!value || typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(`${fieldName} is required`, 400);
  }
};

export const specialtyService = {
  listActive() {
    return specialtyRepository.findAllActive();
  },

  async create(payload) {
    validateRequiredString(payload.name, 'name');

    return specialtyRepository.create({
      name: payload.name.trim(),
      slug: payload.slug ? slugify(payload.slug) : slugify(payload.name),
      description: payload.description,
    });
  },
};