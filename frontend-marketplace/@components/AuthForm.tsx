'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { authenticate } from '@/app/actions';

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const register = mode === 'register';
  const [state, action, pending] = useActionState(authenticate.bind(null, mode), {});

  return (
    <section className="auth-panel">
      <h1>{register ? 'Crea tu cuenta' : 'Inicia sesión'}</h1>
      <p>{register ? 'Regístrate para explorar el catálogo y registrar compras.' : 'Accede a tu cuenta de MiniMarket.'}</p>
      <form action={action} className="stack">
        {register && <label>Nombre completo<input name="nombre" autoComplete="name" minLength={2} maxLength={120} required /></label>}
        <label>Correo electrónico<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <label>Contraseña<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'}
          minLength={8} maxLength={128} required /></label>
        {state.error && <p className="notice error" role="alert">{state.error}</p>}
        <button className="button primary" disabled={pending}>
          {pending ? 'Procesando…' : register ? 'Registrarme' : 'Ingresar'}
        </button>
      </form>
      <p className="auth-alt">
        {register ? '¿Ya tienes cuenta? ' : '¿Aún no tienes cuenta? '}
        <Link href={register ? '/login' : '/register'}>{register ? 'Inicia sesión' : 'Regístrate'}</Link>
      </p>
    </section>
  );
}
