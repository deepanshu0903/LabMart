"use client";

import { useState, useEffect } from "react";
import { accountAction } from "@/lib/account";
import Link from "next/link";
import { User, Phone, Mail, MapPin, Lock } from "lucide-react";

export default function RegisterForm() {
  const [firstName, setFirstName] = useState("");
  const [surname, setSurname] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [password, setPassword] = useState("");
  const [reenterPassword, setReenterPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [returnTo,setReturnTo]=useState("");
  useEffect(()=>{const next=new URLSearchParams(window.location.search).get("next");if(next&&["/book","/partner","/bookings","/admin","/compare"].includes(next))setReturnTo(next);},[]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (password !== reenterPassword) {
      setError("Passwords do not match. Please re-enter passwords correctly.");
      setLoading(false);
      return;
    }

    try {
      await accountAction("register",{email,password,full_name:`${firstName} ${surname}`.trim(),phone,postal_code:postalCode});
      const next=new URLSearchParams(window.location.search).get("next");setReturnTo(next&&["/book","/partner","/bookings","/compare","/admin"].includes(next)?next:"");setSuccess(true);
    } catch (err: any) {
      setError("" + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-100 dark:bg-green-950/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
        </div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Account created</h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto">Your LabMart account is ready. Email verification is not enabled. <Link href={returnTo?"/login?next="+encodeURIComponent(returnTo):"/login"} className="text-blue-600 underline">Sign in</Link>.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && <p role="alert" className="text-red-500 text-xs bg-red-50 dark:bg-red-950/20 border border-red-250 dark:border-red-900 p-3.5 rounded-xl">{error}</p>}
      <form onSubmit={handleRegister} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="register-first" className="block text-xs font-semibold text-slate-650 dark:text-slate-350 mb-1 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" /> Name
            </label>
            <input
              type="text"
              id="register-first" autoComplete="given-name" value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
              placeholder="First name"
              required
            />
          </div>
          <div>
            <label htmlFor="register-last" className="block text-xs font-semibold text-slate-655 dark:text-slate-350 mb-1 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-slate-400" /> Surname
            </label>
            <input
              type="text"
              id="register-last" autoComplete="family-name" value={surname}
              onChange={(e) => setSurname(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
              placeholder="Last name"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="register-phone" className="block text-xs font-semibold text-slate-650 dark:text-slate-350 mb-1 flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Number
          </label>
          <input
            type="tel"
            id="register-phone" autoComplete="tel" value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
            placeholder="e.g. +91 9876543210"
            required
          />
        </div>

        <div>
          <label htmlFor="register-email" className="block text-xs font-semibold text-slate-650 dark:text-slate-350 mb-1 flex items-center gap-1">
            <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address
          </label>
          <input
            type="email"
            id="register-email" autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
            placeholder="name@example.com"
            required
          />
        </div>

        <div>
          <label htmlFor="register-pin" className="block text-xs font-semibold text-slate-650 dark:text-slate-350 mb-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" /> Postal Code
          </label>
          <input
            type="text"
            id="register-pin" autoComplete="postal-code" value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
            placeholder="e.g. 500047" inputMode="numeric" maxLength={6} pattern="[0-9]{6}"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="register-password" className="block text-xs font-semibold text-slate-655 dark:text-slate-350 mb-1 flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-slate-400" /> Password
            </label>
            <input
              type="password"
              id="register-password" autoComplete="new-password" value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
              placeholder="Min 8 characters"
              minLength={8}
              required
            />
          </div>
          <div>
            <label htmlFor="register-confirm" className="block text-xs font-semibold text-slate-655 dark:text-slate-350 mb-1 flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-slate-400" /> Re-enter Password
            </label>
            <input
              type="password"
              id="register-confirm" autoComplete="new-password" value={reenterPassword}
              onChange={(e) => setReenterPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
              placeholder="Confirm password"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-md active:scale-98 disabled:opacity-50 text-sm cursor-pointer"
        >
          {loading ? "Creating account..." : "Sign Up"}
        </button>
      </form>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-4">
        Already have an account?{" "}
        <Link href={returnTo?"/login?next="+encodeURIComponent(returnTo):"/login"} className="text-blue-600 hover:text-blue-700 font-semibold transition-colors">Sign In</Link>
      </p>
    </div>
  );
}
