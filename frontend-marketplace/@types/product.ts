export type Category = { id: number; nombre: string };

export type Product = {
  id: number;
  nombre: string;
  precio: string;
  descripcion: string | null;
  CategoryId: number | null;
  Category: Category | null;
  ImageUrl: string | null;
};

export type User = {
  id: number;
  nombre: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
};

export type AuthResult = { token: string; maxAge: number; user: User };

export type Purchase = { id: number; total: string };

export type ActionState = { error?: string; success?: string; receipt?: Purchase };
