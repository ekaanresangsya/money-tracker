"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Flame, Mail, Lock, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setError(json?.error ?? "Gagal mendaftar.");
        setLoading(false);
        return;
      }

      if (json?.hasSession) {
        setRedirecting(true);
        router.push("/dashboard");
        router.refresh();
      } else {
        setSuccess(
          "Registrasi berhasil! Silakan cek email kamu untuk verifikasi akun sebelum masuk."
        );
        setLoading(false);
      }
    } catch {
      setError("Terjadi kesalahan saat mendaftar. Pastikan konfigurasi Supabase sudah benar.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-md bg-[var(--card)] border border-[var(--border)] rounded-xl p-8">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-11 w-11 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center mb-4 shadow-xs">
            <Flame className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Buat Akun Baru</h1>
          <p className="text-xs text-[var(--muted-foreground)] mt-1">
            Mulai kelola keuangan harianmu dengan Money Tracker
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-lg bg-[var(--primary)]/10 border border-[var(--primary)]/30 p-3.5 text-xs text-[var(--primary)]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-2.5 rounded-lg bg-teal-500/10 border border-teal-500/30 p-3.5 text-xs text-teal-700 dark:text-teal-300">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium text-[var(--muted-foreground)] mb-1.5"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium text-[var(--muted-foreground)] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-xs font-medium text-[var(--muted-foreground)] mb-1.5"
            >
              Konfirmasi Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
              <input
                id="confirmPassword"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || redirecting}
            className="w-full py-2.5 px-4 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-60 font-semibold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {(loading || redirecting) && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            {redirecting
              ? "Mengalihkan ke dashboard..."
              : loading
              ? "Mendaftar..."
              : "Daftar"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[var(--border)]" />
          <span className="text-[11px] uppercase tracking-wider text-[var(--muted-foreground)]">
            atau
          </span>
          <div className="h-px flex-1 bg-[var(--border)]" />
        </div>

        <GoogleAuthButton
          label="Daftar dengan Google"
          onError={(msg) => setError(msg)}
        />

        <p className="text-center text-xs text-[var(--muted-foreground)] mt-6">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="text-[var(--primary)] underline underline-offset-4 font-semibold"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
