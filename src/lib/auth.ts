import { ADMIN_USER } from './seed';
import type { User } from './types';

export function login(username: string, password: string): User | null {
  if (
    username.trim() === ADMIN_USER.username &&
    password === ADMIN_USER.password
  ) {
    return { ...ADMIN_USER };
  }
  return null;
}
