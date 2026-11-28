'use client';

import { useActionState } from 'react';
import { buyProduct } from '@/app/actions';
import { formatPrice } from '@/lib/price';

export default function BuyForm({ id }: { id: number }) {
  const [state, action, pending] = useActionState(buyProduct.bind(null, id), {});

  return (
    <form action={action} className="stack">
      <div className="purchase-controls">
        <label>Cantidad<input type="number" name="cantidad" min={1} max={99} defaultValue={1} required /></label>
        <button className="button primary" disabled={pending}>{pending ? 'Registrando…' : 'Registrar compra'}</button>
      </div>
      {state.receipt && <p className="notice success" role="status">
        Compra #{state.receipt.id} registrada por {formatPrice(state.receipt.total)}.
      </p>}
      {state.error && <p className="notice error" role="alert">{state.error}</p>}
    </form>
  );
}
