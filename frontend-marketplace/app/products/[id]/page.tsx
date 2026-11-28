import Link from 'next/link';
import { notFound } from 'next/navigation';
import BuyForm from '@/@components/BuyForm';
import ProductImage from '@/@components/ProductImage';
import type { Product } from '@/@types/product';
import { api, ApiError } from '@/lib/api';
import { getToken } from '@/lib/session';
import { formatPrice } from '@/lib/price';

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) notFound();
  let product: Product;
  try {
    product = await api<Product>('/products/' + id, await getToken());
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  return (
    <div className="shell detail-page">
      <Link href="/" className="back-link">Volver al catálogo</Link>
      <article className="detail-card">
        <ProductImage src={product.ImageUrl} name={product.nombre} />
        <div className="detail-body">
          <p className="category">{product.Category?.nombre ?? 'Sin categoría'}</p>
          <h1>{product.nombre}</h1>
          <p className="price">{formatPrice(product.precio)}</p>
          {product.descripcion && <p className="description">{product.descripcion}</p>}
          <BuyForm id={product.id} />
        </div>
      </article>
    </div>
  );
}
