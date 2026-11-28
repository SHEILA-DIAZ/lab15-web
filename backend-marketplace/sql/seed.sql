INSERT INTO Categories (nombre, createdAt, updatedAt)
VALUES ('Tecnología', NOW(), NOW()), ('Hogar', NOW(), NOW()), ('Accesorios', NOW(), NOW())
ON DUPLICATE KEY UPDATE nombre = Categories.nombre;

INSERT INTO Products (nombre, precio, descripcion, ImageUrl, CategoryId, createdAt, updatedAt)
SELECT seed.nombre, seed.precio, seed.descripcion, seed.imagen, category.id, NOW(), NOW()
FROM (
  SELECT 'Audífonos inalámbricos' AS nombre, 149.90 AS precio,
         'Auriculares de diadema con conexión Bluetooth y controles integrados.' AS descripcion,
         'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=760&auto=format&fit=crop&q=82' AS imagen,
         'Tecnología' AS categoria
  UNION ALL SELECT 'Cámara instantánea', 329.90, 'Captura e imprime tus recuerdos en formato instantáneo.',
         'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=760&auto=format&fit=crop&q=82', 'Tecnología'
  UNION ALL SELECT 'Taburete de madera', 349.90, 'Taburete compacto de madera clara para un dormitorio o rincón de lectura.',
         'https://images.unsplash.com/photo-1503602642458-232111445657?w=760&auto=format&fit=crop&q=82', 'Hogar'
  UNION ALL SELECT 'Mochila urbana', 89.90, 'Mochila de uso diario con compartimentos interiores y correas ajustables.',
         'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=760&auto=format&fit=crop&q=82', 'Accesorios'
  UNION ALL SELECT 'Reloj de pulsera', 189.90, 'Reloj de pulsera con pantalla circular y correa ajustable.',
         'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=760&auto=format&fit=crop&q=82', 'Accesorios'
  UNION ALL SELECT 'Planta de interior', 44.90, 'Planta decorativa de interior que incluye maceta.',
         'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=760&auto=format&fit=crop&q=82', 'Hogar'
) AS seed
INNER JOIN Categories AS category ON category.nombre = seed.categoria
WHERE NOT EXISTS (SELECT 1 FROM Products AS product WHERE product.nombre = seed.nombre);
