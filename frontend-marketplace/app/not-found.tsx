import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="shell message-page">
      <h1>Página no encontrada</h1>
      <Link href="/" className="button primary">Ir al catálogo</Link>
    </div>
  );
}
