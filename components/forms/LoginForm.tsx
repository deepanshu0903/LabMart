"use client";

import { useState, useEffect } from "react";
import { accountAction } from "@/lib/account";
import Link from "next/link";
import { User, Lock } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const [returnTo,setReturnTo]=useState("");
  useEffect(()=>{const next=new URLSearchParams(window.location.search).get("next");if(next&&["/book","/partner","/bookings","/admin","/compare"].includes(next))setReturnTo(next);},[]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await accountAction("login",{email:identifier,password});
      const next=new URLSearchParams(window.location.search).get("next");
      router.push(next&&["/book","/partner","/bookings","/admin","/compare"].includes(next)?next:"/");router.refresh();
    } catch (err: any) {
      setError("" + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="text-red-500 text-xs bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 p-3.5 rounded-xl">{error}</p>}
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-xs font-semibold text-slate-650 dark:text-slate-350 mb-1 flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-slate-400" /> Email
          </label>
          <input
            id="login-email" autoComplete="email" type="email"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
            placeholder="you@example.com"
            required
          />
        </div>

        <div>
          <label htmlFor="login-password" className="block text-xs font-semibold text-slate-655 dark:text-slate-350 mb-1 flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-slate-400" /> Password
          </label>
          <input
            id="login-password" autoComplete="current-password" type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
            placeholder="••••••••"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-md active:scale-98 disabled:opacity-50 text-sm cursor-pointer"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-4">
        Don&apos;t have an account?{" "}
        <Link href={returnTo?"/register?next="+encodeURIComponent(returnTo):"/register"} className="text-blue-600 hover:text-blue-700 font-semibold transition-colors">Sign Up</Link>
      </p>
    </div>
  );
}
