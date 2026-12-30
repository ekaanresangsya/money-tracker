"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Wallet, AlertCircle, Play, Loader2 } from "lucide-react";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const authError = searchParams.get("error");

  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    authError === "auth_callback_failed"
      ? "Autentikasi Google gagal atau dibatalkan. Silakan coba lagi."
      : null
  );

  async function handleDemoMode() {
    setError(null);
    setDemoLoading(true);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (!res.ok) {
        setError("Gagal memulai mode demo.");
        setDemoLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Gagal memulai mode demo.");
      setDemoLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-md bg-[var(--card)] border border-[var(--border)] rounded-xl p-8">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-12 w-12 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center mb-4 shadow-xs">
            <Wallet className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Money Tracker</h1>
          <p className="text-xs text-[var(--muted-foreground)] mt-1.5">
            Masuk atau daftar dengan akun Google untuk mulai mencatat pengeluaran
            dan pemasukan harianmu
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-2.5 rounded-lg bg-[var(--primary)]/10 border border-[var(--primary)]/30 p-3.5 text-xs text-[var(--primary)]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-3">
          <GoogleAuthButton
            label="Lanjutkan dengan Google"
            onError={(msg) => setError(msg)}
          />

          <div className="flex items-center gap-3 py-1">
            <div className="h-px flex-1 bg-[var(--border)]" />
            <span className="text-[11px] uppercase tracking-wider text-[var(--muted-foreground)]">
              atau
            </span>
            <div className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <button
            type="button"
            disabled={demoLoading}
            onClick={handleDemoMode}
            className="w-full py-2.5 px-4 rounded-lg bg-[var(--muted)] hover:opacity-85 disabled:opacity-60 text-sm font-medium transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {demoLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4 text-[var(--primary)]" />
            )}
            <span>
              {demoLoading
                ? "Membuka mode demo..."
                : "Coba Mode Demo (Tanpa Login)"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--background)] text-sm text-[var(--muted-foreground)]">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
