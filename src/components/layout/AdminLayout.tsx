"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { ToastContainer } from "@/components/ui/Toast";
import { AppDataProvider } from "@/context/AppDataContext";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppDataProvider>
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <div className="lg:pl-64">
          <main>{children}</main>
        </div>
        <ToastContainer />
      </div>
    </AppDataProvider>
  );
}
