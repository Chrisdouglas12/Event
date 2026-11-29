"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function InstallPromptGate() {
  const pathname = usePathname();

  useEffect(() => {
    const isAdminConsole = pathname === "/admin" || pathname.startsWith("/admin/");
    if (isAdminConsole) return;

    const veto = (event: Event) => event.preventDefault();
    window.addEventListener("beforeinstallprompt", veto);
    return () => window.removeEventListener("beforeinstallprompt", veto);
  }, [pathname]);

  return null;
}
