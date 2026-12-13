import { type Options, rateLimit } from 'express-rate-limit';

export const createRateLimiter = (customOptions?: Partial<Options>) => {
  return rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // Máximo 100 peticiones por IP en esa ventana
    standardHeaders: 'draft-7', // Envía headers RateLimit-* estándar
    legacyHeaders: false, // Desactiva los headers X-RateLimit-* antiguos
    // Omitimos el límite en tests normales para no bloquear otros suites de pruebas
    skip: () => process.env.NODE_ENV === 'test' && customOptions?.limit === undefined,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        error: 'Demasiadas peticiones desde esta IP, intenta de nuevo más tarde.',
      });
    },
    ...customOptions,
  });
};

// Instancia por defecto para toda la aplicación
export const globalRateLimiter = createRateLimiter();
