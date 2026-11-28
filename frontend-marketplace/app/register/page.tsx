import type { Metadata } from 'next';
import AuthForm from '@/@components/AuthForm';

export const metadata: Metadata = { title: 'Crear cuenta' };

export default function RegisterPage() {
  return <div className="shell auth-page"><AuthForm mode="register" /></div>;
}
