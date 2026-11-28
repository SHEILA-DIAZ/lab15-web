import type { User } from '@/@types/product';

export const sessionCookie = 'marketplace_session';
const baseUrl = process.env.API_BASE_URL ?? 'http://localhost:3001/api';

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function api<T>(
  path: string,
  token?: string,
  input?: { method: string; body?: unknown },
): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  if (token) headers.set('Authorization', 'Bearer ' + token);
  if (input?.body !== undefined) headers.set('Content-Type', 'application/json');

  let response: Response;
  try {
    response = await fetch(baseUrl.replace(/\/$/, '') + path, {
      method: input?.method ?? 'GET',
      headers,
      body: JSON.stringify(input?.body),
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new ApiError('El servicio no está disponible. Intenta nuevamente.', 503);
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(data?.message ?? 'No se pudo completar la solicitud.', response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export async function readUser(token?: string): Promise<User | null> {
  if (!token) return null;
  try {
    return await api<User>('/auth/me', token);
  } catch (error) {
    if (error instanceof ApiError && [401, 403].includes(error.status)) return null;
    throw error;
  }
}
