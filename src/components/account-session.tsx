import { createContext, useContext, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { Link } from "@tanstack/react-router";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";

export const AccountContext = createContext<User | null>(null);
export function AccountProvider({ user, children }: { user: User | null; children: ReactNode }) {
  return <AccountContext.Provider value={user}>{children}</AccountContext.Provider>;
}
export function useAccount() { return useContext(AccountContext); }
export function AccountLink() {
  const user = useAccount();
  return <Button asChild variant="outline" className="h-11"><Link to={user ? "/account" : "/auth"}><UserRound />{user ? "האזור שלי" : "אזור אישי"}</Link></Button>;
}