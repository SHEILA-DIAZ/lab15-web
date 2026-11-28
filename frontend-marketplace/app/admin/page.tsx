import type { Metadata } from 'next';
import ProductForm from '@/@components/ProductForm';
import type { Category, Product } from '@/@types/product';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/price';
import { requireAdmin } from '@/lib/session';

export const metadata: Metadata = { title: 'Administración' };

export default async function AdminPage() {
  const token = await requireAdmin();
  const [products, categories] = await Promise.all([
    api<Product[]>('/products', token),
    api<Category[]>('/categories', token),
  ]);
  return (
    <div className="shell admin-page">
      <div className="page-intro">
        <h1>Administración</h1>
        <p>Gestiona los productos que aparecen en el catálogo.</p>
      </div>
      <div className="admin-layout">
        <section className="panel" aria-labelledby="new-product">
          <h2 id="new-product">Nuevo producto</h2>
          <ProductForm categories={categories} />
        </section>
        <section className="panel" aria-labelledby="existing-products">
          <h2 id="existing-products">Productos del catálogo <span className="count">{products.length}</span></h2>
          {products.length === 0 && <p>Aún no hay productos en el catálogo.</p>}
          <div className="inventory">
            {products.map(product => (
              <details key={product.id}>
                <summary>
                  <span><strong>{product.nombre}</strong><small>{product.Category?.nombre ?? 'Sin categoría'}</small></span>
                  <span className="inventory-price">{formatPrice(product.precio)}</span>
                </summary>
                <div className="edit-body"><ProductForm product={product} categories={categories} /></div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
