"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AdminLayout } from "@/components/layout/AdminLayout";

export default function AdminRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    const loggedIn = sessionStorage.getItem("admin-logged-in");
    if (!loggedIn) {
      router.replace("/login");
    }
  }, [router]);

  return (
    <AdminLayout>
      {children}
    </AdminLayout>
  );
}
