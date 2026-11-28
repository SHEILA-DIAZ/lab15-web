'use client';

import { useState } from 'react';

export default function ProductImage({ src, name }: { src: string | null; name: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <div className="product-image">
      {src && failedSrc !== src ? (
        // eslint-disable-next-line @next/next/no-img-element -- The administrator supplies external image URLs.
        <img src={src} alt={name} loading="lazy" referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)} />
      ) : (
        <span className="placeholder" aria-hidden="true">{name.trim().slice(0, 1).toUpperCase()}</span>
      )}
    </div>
  );
}
