import 'express';

declare global {
  namespace Express {
    interface Request {
      auth?: {
        authProviderId: string;
        email?: string;
      };
      user?: {
        id: string;
        role: 'ADMIN' | 'VENDEDOR';
      };
    }
  }
}

export {};
