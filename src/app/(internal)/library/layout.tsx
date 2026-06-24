"use client";

import { usePathname } from "next/navigation";
import { LibrarySidebarPanel } from "@/components/library/library-sidebar-panel";

function isTemplateWizardRoute(pathname: string): boolean {
  return pathname === "/library/templates/new" || /\/library\/templates\/[^/]+\/edit$/.test(pathname);
}

export default function LibraryLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (isTemplateWizardRoute(pathname)) {
    return <>{children}</>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-[var(--text-primary)]">Библиотека</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Справочники для сборки коммерческих предложений
        </p>
      </div>

      <div className="app-panel flex min-h-[calc(100vh-11rem)] overflow-hidden p-0">
        <LibrarySidebarPanel />
        <div className="min-w-0 flex-1 overflow-y-auto p-4 md:p-6">{children}</div>
      </div>
    </div>
  );
}
