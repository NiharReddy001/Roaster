export interface AccountUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  auditsUsed: number;
  maxAudits: number;
}

export const BMC_URL =
  process.env.NEXT_PUBLIC_BMC_URL || "https://buymeacoffee.com";

export function notifyAccountUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("roaster:account-updated"));
  }
}
