// Client-side participant session. The 6-digit code is the whole login,
// stored in localStorage so the seller never signs in again.

const KEY = "wiyaman_participant";

export type Session = {
  code: string;
  businessName: string;
  category: string;
};

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function setSession(s: Session) {
  window.localStorage.setItem(KEY, JSON.stringify(s));
}

export function clearSession() {
  window.localStorage.removeItem(KEY);
}
