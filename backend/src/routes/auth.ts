/**
 * Hub Music - Auth Routes
 * Rotas de autenticação: cadastro, login, logout, refresh, perfil
 * Authentication routes: register, login, logout, refresh, profile
 * 
 * @languages pt-BR / en-US
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { hashPassword, verifyPassword } from '../lib/password.js';
import { prisma } from '../utils/prisma.js';
import { ConflictError, UnauthorizedError, ValidationError } from '../utils/errors.js';
import { authMiddleware } from '../middleware/auth.js';
import { accessCookieOptions, refreshCookieOptions, clearCookieOptions } from '../lib/cookies.js';

const registerSchema = z.object({
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().email(),
  password: z.string()
    .min(12, 'Password must be at least 12 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  displayName: z.string().max(100).optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  rememberMe: z.boolean().default(true)
});

export async function authRoutes(fastify: FastifyInstance) {
  // Register / Cadastro
  fastify.post('/register', {
    schema: {
      body: {
        type: 'object',
        required: ['username', 'email', 'password'],
        properties: {
          username: { type: 'string', minLength: 3, maxLength: 50 },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 12 },
          displayName: { type: 'string', maxLength: 100 }
        }
      },
      response: {
        201: {
          type: 'object',
          properties: {
            user: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                username: { type: 'string' },
                email: { type: 'string' },
                displayName: { type: 'string' }
              }
            }
          }
        }
      }
    }
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { username, email, password, displayName } = registerSchema.parse(request.body);

    // Check if user exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }]
      }
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new ConflictError('Email já cadastrado');
      }
      throw new ConflictError('Nome de usuário já está em uso');
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
        displayName: displayName || username
      },
      select: {
        id: true,
        username: true,
        email: true,
        displayName: true,
        createdAt: true
      }
    });

    // Generate tokens
    const accessToken = fastify.jwt.sign(
      { userId: user.id },
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    const refreshToken = fastify.jwt.sign(
      { userId: user.id, rememberMe: true },
      { key: process.env.JWT_REFRESH_SECRET!, expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );

    // Set cookies
    reply.setCookie('accessToken', accessToken, accessCookieOptions());
    reply.setCookie('refreshToken', refreshToken, refreshCookieOptions());

    return reply.status(201).send({ user });
  });

  // Login
  fastify.post('/login', {
    schema: {
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
          rememberMe: { type: 'boolean', default: true }
        }
      }
    }
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { email, password, rememberMe } = loginSchema.parse(request.body);

    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      throw new ValidationError('Credenciais inválidas');
    }

    const validPassword = await verifyPassword(password, user.passwordHash);

    if (!validPassword) {
      throw new ValidationError('Credenciais inválidas');
    }

    // Generate tokens
    const accessToken = fastify.jwt.sign(
      { userId: user.id },
      { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
    );

    const refreshToken = fastify.jwt.sign(
      { userId: user.id, rememberMe },
      { key: process.env.JWT_REFRESH_SECRET!, expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );

    // Set cookies
    reply.setCookie('accessToken', accessToken, accessCookieOptions());
    reply.setCookie('refreshToken', refreshToken, refreshCookieOptions(rememberMe));

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        accountType: user.accountType
      }
    };
  });

  // Logout
  fastify.post('/logout', async (_request: FastifyRequest, reply: FastifyReply) => {
    reply.clearCookie('accessToken', clearCookieOptions());
    reply.clearCookie('refreshToken', clearCookieOptions());

    return { message: 'Logout realizado com sucesso' };
  });

  // Refresh token
  fastify.post('/refresh', async (request: FastifyRequest, reply: FastifyReply) => {
    const refreshToken = request.cookies.refreshToken;

    if (!refreshToken) {
      throw new UnauthorizedError('Refresh token não fornecido');
    }

    try {
      const decoded = await fastify.jwt.verify<{ userId: string; rememberMe?: boolean }>(refreshToken, {
        key: process.env.JWT_REFRESH_SECRET!
      });

      // Generate new tokens (token rotation)
      const newAccessToken = fastify.jwt.sign(
        { userId: decoded.userId },
        { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
      );

      const newRefreshToken = fastify.jwt.sign(
        { userId: decoded.userId, rememberMe: decoded.rememberMe ?? true },
        { key: process.env.JWT_REFRESH_SECRET!, expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
      );

      reply.setCookie('accessToken', newAccessToken, accessCookieOptions());
      reply.setCookie('refreshToken', newRefreshToken, refreshCookieOptions(decoded.rememberMe ?? true));

      return { message: 'Token renovado' };
    } catch (err) {
      throw new UnauthorizedError('Refresh token inválido ou expirado');
    }
  });

  // Get current user (protegido / protected)
  fastify.get('/me', async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.cookies.accessToken && !request.headers.authorization) {
      return { user: null };
    }

    await authMiddleware(request, reply);
    const userId = (request as any).user?.id;

    if (!userId) {
      throw new ValidationError('Usuário não autenticado');
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        displayName: true,
        bio: true,
        avatarUrl: true,
        accountType: true,
        createdAt: true,
        _count: {
          select: {
            tracks: true,
            playlists: true,
            followers: true,
            following: true
          }
        }
      }
    });

    if (!user) {
      throw new ValidationError('Usuário não encontrado');
    }

    return { user };
  });
}
