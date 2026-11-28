'use client';

import { useActionState } from 'react';
import type { Category, Product } from '@/@types/product';
import { deleteProduct, saveProduct } from '@/app/actions';

export default function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const [save, saveAction, saving] = useActionState(saveProduct.bind(null, product?.id ?? null), {});
  const [remove, removeAction, removing] = useActionState(
    async (state: { error?: string }) => product ? deleteProduct(product.id) : state, {},
  );
  const pending = saving || removing;
  return (
    <div>
      <form action={saveAction} className="product-form">
        <label>Nombre<input name="nombre" defaultValue={product?.nombre} maxLength={120} required /></label>
        <label>Precio en soles<input name="precio" type="number" inputMode="decimal" min="0.01" max="99999999.99"
          step="0.01" defaultValue={product?.precio} required /></label>
        <label>Categoría<select name="CategoryId" defaultValue={product?.CategoryId ?? ''}>
          <option value="">Sin categoría</option>
          {categories.map(category => <option key={category.id} value={category.id}>{category.nombre}</option>)}
        </select></label>
        <label>URL de imagen<input name="ImageUrl" type="url" placeholder="https://"
          defaultValue={product?.ImageUrl ?? ''} maxLength={2048} /></label>
        <label className="wide">Descripción<textarea name="descripcion" rows={3}
          defaultValue={product?.descripcion ?? ''} maxLength={2000} /></label>
        <div className="wide form-commands">
          <button className="button primary" disabled={pending}>
            {saving ? 'Guardando…' : product ? 'Guardar cambios' : 'Agregar producto'}
          </button>
          {save.error && <span className="notice error" role="alert">{save.error}</span>}
          {save.success && <span className="notice success" role="status">{save.success}</span>}
        </div>
      </form>
      {product && (
        <form action={removeAction} className="form-commands deletion" onSubmit={event => {
          if (!window.confirm('¿Eliminar este producto del catálogo?')) event.preventDefault();
        }}>
          <button className="button danger" disabled={pending}>{removing ? 'Eliminando…' : 'Eliminar producto'}</button>
          {remove.error && <span className="notice error" role="alert">{remove.error}</span>}
        </form>
      )}
    </div>
  );
}
