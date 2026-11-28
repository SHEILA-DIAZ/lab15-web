import { NextResponse, type NextRequest } from 'next/server';
import { readUser, sessionCookie } from '@/lib/api';

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(sessionCookie)?.value;
  const login = new URL('/login', request.url);
  const user = await readUser(token).catch(() => null);
  if (!user) return NextResponse.redirect(login);
  if (request.nextUrl.pathname.startsWith('/admin') && user.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/', request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/', '/products/:path*', '/admin/:path*'] };
