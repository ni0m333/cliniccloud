import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const tokenService = {
  signAccessToken(user) {
    // Cloud Note:
    // El token contiene identidad y rol, no informacion sensible ni historial medico.
    // Al ser stateless, cualquier instancia de la API puede validar requests sin
    // sesiones en memoria ni sticky sessions del balanceador.
    return jwt.sign(
      {
        sub: user.id,
        role: user.role,
      },
      env.auth.jwtSecret,
      {
        expiresIn: env.auth.jwtExpiresIn,
        issuer: 'cliniccloud-api',
        audience: 'cliniccloud-client',
      },
    );
  },

  verifyAccessToken(token) {
    return jwt.verify(token, env.auth.jwtSecret, {
      issuer: 'cliniccloud-api',
      audience: 'cliniccloud-client',
    });
  },
};