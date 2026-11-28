'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import type { ActionState, AuthResult, Purchase } from '@/@types/product';
import { api, ApiError, sessionCookie } from '@/lib/api';
import { getToken, requireAdmin } from '@/lib/session';

function failure(error: unknown): ActionState {
  return { error: error instanceof ApiError ? error.message : 'No pudimos completar la operación.' };
}

export async function authenticate(
  action: 'login' | 'register',
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  let result: AuthResult;
  try {
    result = await api<AuthResult>('/auth/' + action, undefined, {
      method: 'POST',
      body: { nombre: form.get('nombre'), email: form.get('email'), password: form.get('password') },
    });
  } catch (error) {
    return failure(error);
  }
  (await cookies()).set(sessionCookie, result.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.SESSION_COOKIE_SECURE !== 'false',
    path: '/',
    maxAge: result.maxAge,
  });
  redirect('/');
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token) {
    try {
      await api('/auth/logout', token, { method: 'POST' });
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 401) throw error;
    }
  }
  jar.delete(sessionCookie);
  redirect('/login');
}

export async function saveProduct(
  id: number | null,
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  const token = await requireAdmin();
  try {
    await api(id ? '/products/' + id : '/products', token, {
      method: id ? 'PUT' : 'POST',
      body: {
        nombre: form.get('nombre'),
        precio: form.get('precio'),
        descripcion: form.get('descripcion') || null,
        CategoryId: form.get('CategoryId') || null,
        ImageUrl: form.get('ImageUrl') || null,
      },
    });
  } catch (error) {
    return failure(error);
  }
  revalidatePath('/admin');
  revalidatePath('/');
  return { success: id ? 'Producto actualizado.' : 'Producto agregado al catálogo.' };
}

export async function deleteProduct(id: number): Promise<ActionState> {
  const token = await requireAdmin();
  try {
    await api('/products/' + id, token, { method: 'DELETE' });
  } catch (error) {
    return failure(error);
  }
  revalidatePath('/admin');
  revalidatePath('/');
  return { success: 'Producto eliminado.' };
}

export async function buyProduct(
  productId: number,
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    const receipt = await api<Purchase>('/purchases', await getToken(), {
      method: 'POST',
      body: { productId, cantidad: form.get('cantidad') },
    });
    return { receipt };
  } catch (error) {
    return failure(error);
  }
}
