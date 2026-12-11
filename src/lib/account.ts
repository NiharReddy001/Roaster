export interface AccountUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  emailVerified: boolean;
  auditsUsed: number;
  maxAudits: number;
}

export function notifyAccountUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("roaster:account-updated"));
  }
}
