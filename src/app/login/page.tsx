"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardList, Lock } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@company.com");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    setTimeout(() => {
      if (email && password) {
        sessionStorage.setItem("admin-logged-in", "true");
        router.push("/dashboard");
      } else {
        setError("Please enter email and password");
        setLoading(false);
      }
    }, 500);
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden flex-1 flex-col justify-between bg-indigo-600 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
            <ClipboardList className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xl font-bold">TeamTask Admin</p>
            <p className="text-indigo-200">Team Task Management</p>
          </div>
        </div>
        <div>
          <h1 className="text-4xl font-bold leading-tight">
            Manage your team&apos;s daily work with clarity
          </h1>
          <p className="mt-4 max-w-md text-indigo-100">
            Assign tasks, track progress, and export reports — all from one
            clean admin panel built for team leads.
          </p>
        </div>
        <p className="text-sm text-indigo-200">
          Demo login — any credentials work
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600">
                <ClipboardList className="h-5 w-5 text-white" />
              </div>
              <p className="text-lg font-bold text-slate-900">TeamTask Admin</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50">
              <Lock className="h-6 w-6 text-indigo-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Admin Login</h2>
            <p className="mt-1 text-sm text-slate-500">
              Sign in to manage your team
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}
              <Button type="submit" className="w-full" loading={loading}>
                Sign In
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
