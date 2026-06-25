export interface Role {
  id: string;
}

export interface User {
  id: string;
  username: string;
  roles: Role[];
}

export interface Entitlement {
  id: string;
  userId: string;
  filmId: string;
  createdAt: Date;
  expiresAt: Date;
}