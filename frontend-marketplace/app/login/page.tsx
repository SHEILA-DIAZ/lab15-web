import type { Metadata } from 'next';
import AuthForm from '@/@components/AuthForm';

export const metadata: Metadata = { title: 'Iniciar sesión' };

export default function LoginPage() {
  return <div className="shell auth-page"><AuthForm mode="login" /></div>;
}
