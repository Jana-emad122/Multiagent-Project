"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Lock, Mail, User, ArrowRight, CheckCircle2 } from "lucide-react";
import { apiRequest, setAuthToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("student@university.edu");
  const [password, setPassword] = useState("StudentPass123!");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fillDemo = (role: "student" | "admin") => {
    setIsRegister(false);
    setError(null);
    if (role === "student") {
      setEmail("student@university.edu");
      setPassword("StudentPass123!");
    } else {
      setEmail("admin@university.edu");
      setPassword("AdminPass123!");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isRegister) {
        await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify({
            email,
            password,
            full_name: fullName.trim() || "Student",
            role: "student",
          }),
        });
      }

      const res = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (res && res.access_token) {
        setAuthToken(res.access_token);
        if (isRegister) {
          router.push("/onboarding");
        } else {
          router.push("/dashboard");
        }
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-xl">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-slate-900 tracking-tight">
            {isRegister ? "Create Student Account" : "Sign in to University AI"}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {isRegister ? "Start your personalized academic planning" : "Access your AI agents, roadmaps and schedules"}
          </p>
        </div>

        {/* Demo Credentials Quick Fill */}
        {!isRegister && (
          <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-3 text-xs text-slate-700">
            <div className="font-semibold text-blue-900 mb-1.5 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" /> One-Click Demo Logins:
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fillDemo("student")}
                className="flex-1 rounded-lg bg-white border border-blue-200 py-1 px-2 text-center text-xs font-semibold text-blue-700 hover:bg-blue-50 shadow-sm"
              >
                Demo Student
              </button>
              <button
                type="button"
                onClick={() => fillDemo("admin")}
                className="flex-1 rounded-lg bg-white border border-slate-200 py-1 px-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm"
              >
                Demo Admin
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Sarah Chen"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-md hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {loading ? "Authenticating..." : isRegister ? "Create Account & Start Onboarding" : "Sign In"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError(null);
              if (!isRegister) {
                setEmail("");
                setPassword("");
              } else {
                setEmail("student@university.edu");
                setPassword("StudentPass123!");
              }
            }}
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            {isRegister ? "Already have an account? Sign in" : "Need an account? Register now"}
          </button>
        </div>
      </div>
    </div>
  );
}
