import Link from 'next/link';
import type { User } from '@/@types/product';
import { logout } from '@/app/actions';

export default function Navbar({ user }: { user: User | null }) {
  return (
    <header className="topbar">
      <div className="shell topbar-inner">
        <Link href="/" className="wordmark">Mini<span>Market</span></Link>
        {user ? (
          <>
            <nav className="main-nav" aria-label="Navegación principal">
              <Link href="/">Catálogo</Link>
              {user.role === 'ADMIN' && <Link href="/admin">Administración</Link>}
            </nav>
            <div className="user-menu">
              <span className="user-name">{user.nombre}</span>
              <form action={logout}><button className="button quiet">Salir</button></form>
            </div>
          </>
        ) : (
          <nav className="user-menu" aria-label="Cuenta">
            <Link href="/login">Ingresar</Link>
            <Link href="/register" className="button primary">Crear cuenta</Link>
          </nav>
        )}
      </div>
    </header>
  );
}
