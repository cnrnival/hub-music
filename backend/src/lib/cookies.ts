/**
 * Hub Music - Cookie Options
 * Opções de cookie compartilhadas: SameSite correto para dev e produção
 * Shared cookie options: correct SameSite for dev and production
 *
 * @languages pt-BR / en-US
 */

import type { CookieSerializeOptions } from '@fastify/cookie';

function baseOptions(): CookieSerializeOptions {
  const isProduction = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProduction,
    // Frontend e backend ficam em domínios diferentes em produção.
    // Cross-site precisa de SameSite=None + Secure.
    sameSite: isProduction ? 'none' : 'lax',
    path: '/'
  };
}

export function accessCookieOptions(): CookieSerializeOptions {
  return { ...baseOptions(), maxAge: 15 * 60 };
}

export function refreshCookieOptions(rememberMe = true): CookieSerializeOptions {
  return rememberMe
    ? { ...baseOptions(), maxAge: 7 * 24 * 60 * 60 }
    : baseOptions();
}

export function clearCookieOptions(): CookieSerializeOptions {
  return baseOptions();
}
