"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authStorage } from "@/src/auth/storage";
import { cn } from "@/src/ui/cn";
import { pillAmber } from "@/src/ui/tokens";

export function AdminLogoutButton() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    authStorage.clear();
    router.push("/login");
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-2 text-[11px] uppercase tracking-[0.25em] transition",
        pillAmber,
        "hover:border-amber-400/60 hover:text-amber-100 disabled:cursor-not-allowed disabled:border-amber-500/20 disabled:bg-amber-500/5 disabled:text-amber-200/60",
      )}
    >
      {isLoggingOut ? (
        <>
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-amber-300/50 border-t-amber-100" />
          <span>Saliendo...</span>
        </>
      ) : (
        "Cerrar sesion"
      )}
    </button>
  );
}
