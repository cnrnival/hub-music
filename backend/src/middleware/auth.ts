/**
 * Hub Music - Auth Middleware
 * Middleware de autenticação: verificação de JWT, rotação de token
 * Authentication middleware: JWT verification, token rotation
 *
 * @languages pt-BR / en-US
 */

import { FastifyRequest, FastifyReply } from 'fastify';
import { UnauthorizedError } from '../utils/errors.js';
import { accessCookieOptions } from '../lib/cookies.js';

export async function authMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    // Try to get token from cookie first
    const accessToken = request.cookies.accessToken;

    if (!accessToken) {
      // Check Authorization header
      const authHeader = request.headers.authorization;
      if (authHeader?.startsWith('Bearer ')) {
        const token = authHeader.slice(7);
        // Verify token manually using the default JWT instance
        const decoded = await request.server.jwt.verify<{ userId: string }>(token);
        (request as any).user = { id: decoded.userId };
      } else {
        throw new UnauthorizedError('Token de acesso não fornecido');
      }
    } else {
      // Use the built-in jwtVerify which reads from cookie
      const decoded = await request.jwtVerify<{ userId: string }>();
      (request as any).user = { id: decoded.userId };
    }
  } catch (err) {
    // Check if it's a token expiration
    if (err instanceof Error && (
      err.message.includes('expired') ||
      err.message.includes('jwt expired') ||
      err.message.includes('JWT expired')
    )) {
      // Try to refresh token
      const refreshToken = request.cookies.refreshToken;
      if (refreshToken) {
        try {
          // Refresh token is signed and verified by the refresh JWT instance
          const decoded = await request.server.jwt.verify<{ userId: string }>(refreshToken, {
            key: process.env.JWT_REFRESH_SECRET!
          });

          // Generate new access token
          const newAccessToken = request.server.jwt.sign(
            { userId: decoded.userId },
            { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
          );

          // Set new access token cookie
          reply.setCookie('accessToken', newAccessToken, accessCookieOptions());

          // Attach user to request
          (request as any).user = { id: decoded.userId };
          return;
        } catch (refreshErr) {
          throw new UnauthorizedError('Sessão expirada, faça login novamente');
        }
      }
      throw new UnauthorizedError('Token expirado');
    }

    if (err instanceof Error && err.message.includes('invalid')) {
      throw new UnauthorizedError('Token inválido');
    }

    throw err;
  }
}

export function optionalAuth(
  request: FastifyRequest,
  reply: FastifyReply,
  done: () => void
) {
  const accessToken = request.cookies.accessToken;

  if (accessToken) {
    request.jwtVerify<{ userId: string }>().catch(() => {
      // Ignore invalid token for optional auth
    });
  }

  done();
}
