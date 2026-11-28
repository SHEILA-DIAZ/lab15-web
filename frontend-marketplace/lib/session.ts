import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { readUser, sessionCookie } from './api';

export const getToken = cache(async () => (await cookies()).get(sessionCookie)?.value);
export const getUser = cache(async () => readUser(await getToken()));

export async function requireAdmin() {
  const user = await getUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN') redirect('/');
  return (await getToken())!;
}
