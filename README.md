# MiniMarket | Laboratorio 15

Aplicación de catálogo, compras y administración. El backend usa Express, Sequelize y MySQL. El frontend usa Next.js con App Router, TypeScript y Tailwind CSS.

## Ejecutar en Windows

Requiere Node.js 20.9 o posterior (probado con Node.js 24), npm y una base MySQL. Para usar Docker Desktop, ejecutar en la raíz:

```powershell
docker compose up -d --wait
Copy-Item backend-marketplace/.env.example backend-marketplace/.env
Copy-Item frontend-marketplace/.env.example frontend-marketplace/.env.local
```

Si ya tienes MySQL, crea una base vacía y configura `DATABASE_URL` en el backend con sus credenciales. En el archivo `backend-marketplace/.env` define las cuentas de prueba antes de ejecutar los datos iniciales. Estos valores son para una base local y desechable:

| Variable | Valor local |
| --- | --- |
| `ADMIN_EMAIL` | `admin@minimarket.test` |
| `ADMIN_PASSWORD` | Define una contraseña de prueba de al menos 8 caracteres |
| `CUSTOMER_EMAIL` | `cliente@minimarket.test` |
| `CUSTOMER_PASSWORD` | Define otra contraseña de prueba de al menos 8 caracteres |

En la primera terminal:

```powershell
cd backend-marketplace
npm.cmd ci
npm.cmd run seed
npm.cmd run dev
```

En otra terminal, desde la raíz:

```powershell
cd frontend-marketplace
npm.cmd ci
npm.cmd run dev
```

Abre [el catálogo local](http://localhost:3000) o [el panel de administración](http://localhost:3000/admin). El registro público crea cuentas `CUSTOMER`. La cuenta `ADMIN` se crea con el comando de datos iniciales. Las compras se guardan en la base de datos con su precio unitario, cantidad y total. El botón de compra registra un pedido sin procesar pagos.

## Rutas y permisos

| Ruta | Acceso |
| --- | --- |
| `/login` y `/register` | Público |
| `/` y `/products/[id]` | CUSTOMER, ADMIN |
| `/admin` | ADMIN |
| `GET /api/products`, `GET /api/products/:id`, `GET /api/categories` | CUSTOMER, ADMIN |
| `POST /api/purchases` | CUSTOMER, ADMIN |
| `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` | ADMIN |

La API espera una sesión `Bearer` obtenida con `POST /api/auth/login`. Para filtrar productos, usa `GET /api/products?category=<id>`. El catálogo carga sus datos en el servidor con `fetch` y `cache: 'no-store'`. Next.js usa `proxy.ts` para aplicar la matriz de páginas. Express valida la sesión y el rol en cada ruta protegida. [Documentación de Next.js Proxy](https://nextjs.org/docs/app/getting-started/proxy)

## Despliegue

1. Crea una base MySQL en Railway. En el servicio MySQL habilita la conexión TCP pública y usa el valor de `MYSQL_PUBLIC_URL` como `DATABASE_URL` de Render. Si tu endpoint tiene TLS verificable, activa `MYSQL_SSL=true`. [MySQL en Railway](https://docs.railway.com/databases/mysql)
2. Crea un Web Service Node en Render y enlaza el repositorio. En un monorepo selecciona `backend-marketplace` como directorio raíz. Usa `npm ci` para instalar y `npm start` para ejecutar. Configura `NODE_VERSION=24`, `DATABASE_URL` y `TRUST_PROXY=1`. Usa `/api/health` como ruta de salud. [Primer despliegue en Render](https://render.com/docs/your-first-deploy)
3. Importa el repositorio en Vercel y selecciona `frontend-marketplace` como directorio raíz. Elige Next.js, Node.js 24 y configura `API_BASE_URL=https://<servicio>.onrender.com/api` en el entorno de producción. [Configuración de compilación en Vercel](https://vercel.com/docs/builds/configure-a-build)
4. Agrega el origen de producción de Vercel a `CORS_ORIGINS` en Render, por ejemplo `https://<proyecto>.vercel.app`. Si necesitas varios orígenes, sepáralos con comas. El valor incluye protocolo y dominio, sin ruta ni barra final.
5. Ejecuta `npm run seed` desde el backend con la conexión de Railway y credenciales distintas para cuentas de evaluación. Comparte solo las credenciales de evaluación por el canal indicado para la entrega.

No publiques archivos `.env`. Comparte los enlaces de los repositorios y la URL pública de Vercel una vez que estén disponibles.
