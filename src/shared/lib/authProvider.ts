import { createRemoteJWKSet, jwtVerify } from 'jose';
import { UnauthorizedError } from '../errors/unauthorizedError.js';

export interface VerifiedIdentity {
  authProviderId: string;
  email?: string;
}

const JWKS = createRemoteJWKSet(new URL(`${process.env.NEON_AUTH_URL}/.well-known/jwks.json`));

// Si mañana cambias a Supabase, Firebase o JWT propio, SOLO editas esta función
export const verifyAuthToken = async (token: string) => {
  try {
    const { payload } = await jwtVerify(token, JWKS);

    if (!payload.sub) {
      throw new UnauthorizedError('Token sin identificador');
    }

    return {
      authProviderId: payload.sub,
      ...(typeof payload.email === 'string' ? { email: payload.email } : {}),
    };
  } catch {
    throw new UnauthorizedError('Token inválido o expirado');
  }
};
