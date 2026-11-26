
export type DemoUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: "customer" | "agent";
  approved: boolean;
  blocked: boolean;
};

export type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string;
  property_type: string;
  message: string;
  status: string;
  date: string;
};

export function readStore<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

export function saveStore(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getSession() {
  return readStore<any>("rep_session", null);
}

export function logout() {
  localStorage.removeItem("rep_session");
}

export const ADMIN_EMAIL = "logilogu1822@gmail.com";
export const ADMIN_PASSWORD = "Admin@123";
