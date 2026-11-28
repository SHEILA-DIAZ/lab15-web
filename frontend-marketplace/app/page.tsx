import Link from 'next/link';
import ProductImage from '@/@components/ProductImage';
import type { Category, Product } from '@/@types/product';
import { api } from '@/lib/api';
import { getToken } from '@/lib/session';
import { formatPrice } from '@/lib/price';

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ categoria?: string }> }) {
  const { categoria } = await searchParams;
  const active = typeof categoria === 'string' && /^[1-9]\d*$/.test(categoria) && Number(categoria) <= 2147483647
    ? Number(categoria) : null;
  const token = await getToken();
  const [products, categories] = await Promise.all([
    api<Product[]>(active ? '/products?category=' + active : '/products', token),
    api<Category[]>('/categories', token),
  ]);

  return (
    <div className="shell catalog">
      <section className="hero">
        <h1>Explora el catálogo</h1>
        <p>Encuentra productos de tecnología, hogar y accesorios.</p>
      </section>
      <section aria-labelledby="products-heading" className="catalog-section">
        <div className="section-header">
          <div>
            <h2 id="products-heading">Productos</h2>
            <p>{products.length} {products.length === 1 ? 'producto disponible' : 'productos disponibles'}</p>
          </div>
          <nav className="filters" aria-label="Filtrar por categoría">
            <Link href="/" aria-current={!active ? 'page' : undefined}>Todos</Link>
            {categories.map(category => (
              <Link key={category.id} href={'/?categoria=' + category.id}
                aria-current={active === category.id ? 'page' : undefined}>{category.nombre}</Link>
            ))}
          </nav>
        </div>
        {products.length === 0 ? <div className="empty">No hay productos en esta categoría.</div> : (
          <div className="product-grid">
            {products.map(product => (
              <Link href={'/products/' + product.id} className="product-card" key={product.id}>
                <ProductImage src={product.ImageUrl} name={product.nombre} />
                <div className="card-body">
                  <p className="category">{product.Category?.nombre ?? 'Sin categoría'}</p>
                  <h3>{product.nombre}</h3>
                  <p className="price">{formatPrice(product.precio)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
