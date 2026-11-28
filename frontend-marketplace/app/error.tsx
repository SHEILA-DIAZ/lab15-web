'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="shell message-page">
      <h1>No pudimos cargar esta página</h1>
      <p>Intenta nuevamente en unos momentos.</p>
      <button onClick={reset} className="button primary">Reintentar</button>
    </div>
  );
}
