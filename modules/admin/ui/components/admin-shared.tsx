"use client";

import { Button } from "@/components/ui/button";

export function AdminPageShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 lg:py-8">
      <h1 className="text-2xl font-semibold tracking-[-0.01em]">{title}</h1>
      <p className="mt-1 max-w-[68ch] text-sm text-muted-foreground">
        {description}
      </p>
      <div className="mt-6 space-y-8">{children}</div>
    </div>
  );
}

export function AdminError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-sm font-medium">Data belum bisa dimuat.</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Periksa koneksi kamu, lalu coba lagi.
      </p>
      <Button type="button" variant="outline" className="mt-4" onClick={onRetry}>
        Coba lagi
      </Button>
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <div aria-hidden className="space-y-3">
      <div className="h-28 animate-pulse rounded-xl bg-muted" />
      <div className="h-40 animate-pulse rounded-xl bg-muted" />
    </div>
  );
}

export function formatAdminDate(value: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatAdminDateTime(value: Date | string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}
