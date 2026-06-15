"use client";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppHeader } from "@/components/layout/app-header";
import { AssistantChatWidget } from "@/components/assistant/assistant-chat-widget";

export function InternalShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell flex h-screen flex-col overflow-hidden bg-[var(--bg-app)]">
      <AppHeader />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <AppSidebar />
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[var(--bg-main)] p-6 md:p-8">
          <div className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col overflow-y-auto">
            {children}
          </div>
        </main>
      </div>
      <AssistantChatWidget />
    </div>
  );
}
