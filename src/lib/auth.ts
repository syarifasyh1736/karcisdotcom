import { useSyncExternalStore } from 'react';
import { TOKEN_KEY, USER_KEY, type User, type UserLogin } from './api';

export type StoredUser = {
  id: number;
  username: string;
  name: string;
  avatar_url?: string;
};

export type AuthState = {
  token: string | null;
  user: StoredUser | null;
};

function readUser(): StoredUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

function readState(): AuthState {
  return { token: localStorage.getItem(TOKEN_KEY), user: readUser() };
}

let cachedSnapshot: AuthState = readState();
let cachedKey = JSON.stringify(cachedSnapshot);

function refreshSnapshot() {
  const next = readState();
  const key = JSON.stringify(next);
  if (key !== cachedKey) {
    cachedSnapshot = next;
    cachedKey = key;
  }
}

function subscribe(onStoreChange: () => void) {
  const onChange = () => {
    refreshSnapshot();
    onStoreChange();
  };
  window.addEventListener('storage', onChange);
  window.addEventListener('karcis-auth-change', onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener('karcis-auth-change', onChange);
  };
}

function getSnapshot(): AuthState {
  refreshSnapshot();
  return cachedSnapshot;
}

export function useAuth(): AuthState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function saveLogin(login: UserLogin) {
  const stored: StoredUser = {
    id: login.id,
    username: login.username,
    name: login.name,
    avatar_url: login.avatar_url,
  };
  localStorage.setItem(TOKEN_KEY, login.token);
  localStorage.setItem(USER_KEY, JSON.stringify(stored));
  window.dispatchEvent(new Event('karcis-auth-change'));
}

export function saveUser(user: User | StoredUser) {
  const stored: StoredUser = {
    id: user.id,
    username: user.username,
    name: user.name,
    avatar_url: user.avatar_url,
  };
  localStorage.setItem(USER_KEY, JSON.stringify(stored));
  window.dispatchEvent(new Event('karcis-auth-change'));
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event('karcis-auth-change'));
}

export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'K'
  );
}
