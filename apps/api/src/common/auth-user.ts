import { Role } from '@prisma/client';

export interface AuthUser {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  roles: Role[];
}
