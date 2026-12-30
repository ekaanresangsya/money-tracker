"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Flame, AlertCircle } from "lucide-react";
import { GoogleAuthButton } from "@/components/GoogleAuthButton";

function LoginContent() {
  const searchParams = useSearchParams();
  const authError = searchParams.get("error");

  const [error, setError] = useState<string | null>(
    authError === "auth_callback_failed"
      ? "Autentikasi Google gagal atau dibatalkan. Silakan coba lagi."
      : null
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-md bg-[var(--card)] border border-[var(--border)] rounded-xl p-8">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-12 w-12 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] flex items-center justify-center mb-4 shadow-xs">
            <Flame className="h-6 w-6" />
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

        <GoogleAuthButton
          label="Lanjutkan dengan Google"
          onError={(msg) => setError(msg)}
        />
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
