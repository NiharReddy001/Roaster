"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { AccountUser } from "@/lib/account";

interface AccountContextValue {
  user: AccountUser | null;
  resolved: boolean;
  setUser: (nextUser: AccountUser | null) => void;
  refreshAccount: () => Promise<void>;
}

const AccountContext = createContext<AccountContextValue>({
  user: null,
  resolved: false,
  setUser: () => undefined,
  refreshAccount: async () => undefined,
});

export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<AccountUser | null>(null);
  const [resolved, setResolved] = useState(false);

  const setUser = useCallback((nextUser: AccountUser | null) => {
    setUserState(nextUser);
    setResolved(true);
  }, []);

  const refreshAccount = useCallback(async () => {
    try {
      const res = await fetch("/api/account/me", { cache: "no-store" });
      if (!res.ok) {
        setResolved(true);
        return;
      }
      const data = (await res.json()) as { user?: AccountUser | null };
      setUserState(data.user ?? null);
    } catch {
      // Ignore transient network errors
    } finally {
      setResolved(true);
    }
  }, []);

  useEffect(() => {
    function handleAccountUpdated() {
      void refreshAccount();
    }
    window.addEventListener("roaster:account-updated", handleAccountUpdated);
    return () => {
      window.removeEventListener(
        "roaster:account-updated",
        handleAccountUpdated
      );
    };
  }, [refreshAccount]);

  return (
    <AccountContext.Provider
      value={{ user, resolved, setUser, refreshAccount }}
    >
      {children}
    </AccountContext.Provider>
  );
}

export function AccountSync({
  initialUser,
}: {
  initialUser: AccountUser | null;
}) {
  const { setUser } = useContext(AccountContext);

  useEffect(() => {
    setUser(initialUser);
  }, [initialUser, setUser]);

  return null;
}

export function useAccount() {
  return useContext(AccountContext);
}
