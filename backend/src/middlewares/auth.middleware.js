import { tokenService } from '../services/token.service.js';
import { AppError } from '../utils/app-error.js';

export const authenticate = (req, _res, next) => {
  try {
    const authorizationHeader = req.headers.authorization;

    if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
      throw new AppError('Missing bearer token', 401);
    }

    const token = authorizationHeader.slice('Bearer '.length);
    const payload = tokenService.verifyAccessToken(token);

    req.user = {
      id: payload.sub,
      role: payload.role,
    };

    next();
  } catch (_error) {
    next(new AppError('Invalid or expired token', 401));
  }
};

export const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return next(new AppError('Forbidden', 403));
  }

  return next();
};