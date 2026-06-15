"use client";

import { useEffect, useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import { rehydrateAllStores } from "@/lib/rehydrate-stores";

function AppBootstrap() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-[var(--bg-app)]"
      suppressHydrationWarning
    >
      <p className="text-sm text-[var(--text-secondary)]">Загрузка...</p>
    </div>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void rehydrateAllStores().then(() => setReady(true));
  }, []);

  if (!ready) {
    return <AppBootstrap />;
  }

  return (
    <TooltipProvider>
      {children}
      <Toaster position="top-right" richColors closeButton />
    </TooltipProvider>
  );
}
