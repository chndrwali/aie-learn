"use client";

import { PasswordInput } from "@/components/custom/password-input";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";
import { changePassword, deleteUser, updateUser } from "@/lib/auth-client";
import { useTRPC } from "@/trpc/client";
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { Download, Loader2 } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { toast } from "sonner";

/**
 * Profil dan pengaturan (gelombang 2): ringkasan akun dan progres asli,
 * ganti nama, ganti password, pilihan tema, unduh data JSON, hapus akun.
 * Sertifikat belum ada di gelombang ini, jadi tidak ditampilkan.
 *
 * Router profile didaftarkan ke _app.ts oleh parent saat integrasi, jadi
 * akses ekspor datanya lewat cast bertipe eksplisit, mengikuti pola
 * learning-api.ts gelombang 1.
 */

type ProfileApi = {
  profile: {
    exportData: {
      queryOptions: (opts?: {
        enabled?: boolean;
      }) => UseQueryOptions<unknown, Error>;
    };
  };
};

type AuthError = { message?: string; code?: string };

/** Pesan error Better Auth dalam Bahasa Indonesia, tanpa pesan mentah. */
function mapProfileAuthError(error: AuthError, fallback: string): string {
  const message = error.message ?? "";
  if (
    error.code === "INVALID_PASSWORD" ||
    message.includes("Invalid password")
  ) {
    return "Password saat ini salah. Periksa lagi, lalu coba kembali.";
  }
  if (
    error.code === "PASSWORD_TOO_SHORT" ||
    message.toLowerCase().includes("too short")
  ) {
    return "Password baru minimal 8 karakter. Tambahkan karakter lagi.";
  }
  if (error.code === "CREDENTIAL_ACCOUNT_NOT_FOUND") {
    return "Akun ini tidak memakai password. Perubahan password tidak tersedia.";
  }
  if (error.code === "SESSION_EXPIRED" || message.includes("Session expired")) {
    return "Sesi kamu sudah kedaluwarsa. Masuk lagi, lalu coba kembali.";
  }
  return fallback;
}

const inputClassName =
  "h-11 rounded-lg border-input bg-card font-sans text-base shadow-none sm:h-10 sm:text-sm";
const buttonClassName = "h-11 cursor-pointer rounded-lg sm:h-10";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t py-8 first:border-t-0 first:pt-0">
      <h2 className="font-sans text-base font-semibold">{title}</h2>
      {description ? (
        <p className="mt-1 max-w-[68ch] font-sans text-sm text-muted-foreground">
          {description}
        </p>
      ) : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function ProfileSettings() {
  const { user, isPending, refetch } = useCurrentUser();
  const trpc = useTRPC();
  const overviewQuery = useQuery(trpc.progress.overview.queryOptions());

  if (isPending) {
    return (
      <div className="mt-8 max-w-[720px] space-y-3" aria-label="Memuat profil">
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-11 w-full max-w-md rounded-lg" />
        <Skeleton className="h-11 w-full max-w-md rounded-lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mt-8 max-w-[720px] rounded-xl border p-6">
        <p className="font-sans text-sm">
          Sesi kamu sudah berakhir. Masuk lagi untuk membuka profil.
        </p>
        <Button asChild className={`mt-4 ${buttonClassName}`}>
          <Link href="/login?callbackURL=%2Fprofile">Masuk</Link>
        </Button>
      </div>
    );
  }

  const initials = (user.name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="mt-8 max-w-[720px]">
      <Section title="Ringkasan">
        <div className="flex items-center gap-4">
          <span
            aria-hidden
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary font-sans text-base font-medium text-secondary-foreground"
          >
            {initials || "A"}
          </span>
          <div className="min-w-0">
            <p className="truncate font-sans text-base font-medium">
              {user.name || "Tanpa nama"}
            </p>
            <p className="truncate font-sans text-sm text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>
        <div className="mt-5">
          {overviewQuery.isPending ? (
            <Skeleton className="h-10 w-full max-w-md rounded-lg" />
          ) : overviewQuery.isError || !overviewQuery.data ? (
            <p className="font-sans text-sm text-muted-foreground">
              Progres belum bisa dimuat.{" "}
              <button
                type="button"
                onClick={() => void overviewQuery.refetch()}
                className="cursor-pointer font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Coba lagi
              </button>
            </p>
          ) : (
            <>
              <p className="font-sans text-sm tabular-nums">
                <span className="text-xl font-semibold">
                  {overviewQuery.data.percent}%
                </span>{" "}
                {overviewQuery.data.completed} dari{" "}
                {overviewQuery.data.totalLessons} materi selesai
              </p>
              <Progress
                value={overviewQuery.data.percent}
                aria-label={`Progres total: ${overviewQuery.data.completed} dari ${overviewQuery.data.totalLessons} materi selesai`}
                className="mt-2 h-1.5 w-full max-w-md bg-muted"
              />
            </>
          )}
        </div>
      </Section>

      <Section title="Nama">
        <NameForm
          key={user.name ?? ""}
          initialName={user.name ?? ""}
          onSaved={() => void refetch()}
        />
      </Section>

      <Section title="Password">
        <PasswordForm />
      </Section>

      <Section title="Tampilan">
        <ThemeChoice />
      </Section>

      <Section
        title="Data saya"
        description="Unduh progres, catatan, dan materi tersimpan milikmu sebagai file JSON."
      >
        <ExportDataButton />
      </Section>

      <Section
        title="Hapus akun"
        description="Akun, progres, catatan, dan materi tersimpan akan terhapus dan tidak bisa dikembalikan."
      >
        <DeleteAccountDialog />
      </Section>
    </div>
  );
}

function NameForm({
  initialName,
  onSaved,
}: {
  initialName: string;
  onSaved: () => void;
}) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Nama minimal 2 karakter. Tulis nama kamu.");
      return;
    }
    if (trimmed.length > 100) {
      setError("Nama maksimal 100 karakter. Pendekkan sedikit.");
      return;
    }
    setError(null);
    setSaving(true);
    await updateUser(
      { name: trimmed },
      {
        onSuccess: () => {
          setSaving(false);
          toast.success("Nama sudah diganti.");
          onSaved();
        },
        onError: (ctx) => {
          setSaving(false);
          setError(
            mapProfileAuthError(
              ctx.error,
              "Nama gagal diganti. Coba lagi sebentar lagi.",
            ),
          );
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-3">
      <div className="space-y-2">
        <Label htmlFor="profile-name">Nama</Label>
        <Input
          id="profile-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "profile-name-error" : undefined}
          className={inputClassName}
        />
        {error ? (
          <p
            id="profile-name-error"
            role="alert"
            className="font-sans text-[13px] text-destructive"
          >
            {error}
          </p>
        ) : null}
      </div>
      <Button
        type="submit"
        disabled={saving || name.trim() === initialName.trim()}
        className={buttonClassName}
      >
        {saving ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : null}
        {saving ? "Menyimpan" : "Simpan nama"}
      </Button>
    </form>
  );
}

function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (currentPassword === "") {
      setError("Isi password saat ini dulu.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Password baru minimal 8 karakter. Tambahkan karakter lagi.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Ulangi password belum sama. Ketik ulang password barunya.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("Password baru sama dengan password saat ini. Pakai yang lain.");
      return;
    }
    setError(null);
    setSaving(true);
    await changePassword(
      { currentPassword, newPassword, revokeOtherSessions: false },
      {
        onSuccess: () => {
          setSaving(false);
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
          toast.success("Password sudah diganti.");
        },
        onError: (ctx) => {
          setSaving(false);
          setError(
            mapProfileAuthError(
              ctx.error,
              "Password gagal diganti. Coba lagi sebentar lagi.",
            ),
          );
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <div className="space-y-2">
        <Label htmlFor="profile-current-password">Password saat ini</Label>
        <PasswordInput
          id="profile-current-password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          autoComplete="current-password"
          className={inputClassName}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="profile-new-password">Password baru</Label>
        <PasswordInput
          id="profile-new-password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          autoComplete="new-password"
          aria-describedby="profile-new-password-help"
          className={inputClassName}
        />
        <p
          id="profile-new-password-help"
          className="font-sans text-[13px] text-muted-foreground"
        >
          Minimal 8 karakter.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="profile-confirm-password">Ulangi password baru</Label>
        <PasswordInput
          id="profile-confirm-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          autoComplete="new-password"
          className={inputClassName}
        />
      </div>
      {error ? (
        <p role="alert" className="font-sans text-[13px] text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={saving} className={buttonClassName}>
        {saving ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : null}
        {saving ? "Menyimpan" : "Ganti password"}
      </Button>
    </form>
  );
}

const THEME_OPTIONS = [
  { value: "light", label: "Terang" },
  { value: "dark", label: "Gelap" },
  { value: "system", label: "Ikuti sistem" },
] as const;

function ThemeChoice() {
  const { theme, setTheme } = useTheme();
  // Tema tersimpan baru terbaca di client; sebelum mount radio dinonaktifkan
  // supaya tidak ada perbedaan render server dan client.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  return (
    <RadioGroup
      value={mounted ? (theme ?? "dark") : undefined}
      onValueChange={setTheme}
      aria-label="Pilihan tema"
      className="max-w-md gap-1"
    >
      {THEME_OPTIONS.map((option) => (
        <div key={option.value} className="flex items-center">
          <RadioGroupItem
            id={`profile-theme-${option.value}`}
            value={option.value}
            disabled={!mounted}
            className="size-[18px] cursor-pointer"
          />
          <Label
            htmlFor={`profile-theme-${option.value}`}
            className="min-h-11 flex-1 cursor-pointer px-3 font-sans text-sm font-normal"
          >
            {option.label}
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
}

function ExportDataButton() {
  const trpc = useTRPC() as unknown as ProfileApi;
  const exportQuery = useQuery(
    trpc.profile.exportData.queryOptions({ enabled: false }),
  );
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    setError(null);
    setDownloading(true);
    try {
      const result = await exportQuery.refetch();
      if (result.error || result.data === undefined) {
        throw result.error ?? new Error("Data kosong");
      }
      const blob = new Blob([JSON.stringify(result.data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `aie-learn-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("Data sudah diunduh.");
    } catch {
      setError("Data gagal diunduh. Coba lagi sebentar lagi.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        disabled={downloading}
        onClick={() => void handleDownload()}
        className={`${buttonClassName} border-input`}
      >
        {downloading ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : (
          <Download aria-hidden className="size-4" />
        )}
        {downloading ? "Menyiapkan data" : "Unduh data JSON"}
      </Button>
      {error ? (
        <p role="alert" className="mt-2 font-sans text-[13px] text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function DeleteAccountDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (password === "") {
      setError("Isi password kamu untuk konfirmasi.");
      return;
    }
    setError(null);
    setDeleting(true);
    await deleteUser(
      { password },
      {
        onSuccess: () => {
          toast.success("Akun sudah dihapus.");
          router.push("/");
          router.refresh();
        },
        onError: (ctx) => {
          setDeleting(false);
          setError(
            mapProfileAuthError(
              ctx.error,
              "Akun gagal dihapus. Coba lagi sebentar lagi.",
            ),
          );
        },
      },
    );
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (deleting) return;
        setOpen(nextOpen);
        if (!nextOpen) {
          setPassword("");
          setError(null);
        }
      }}
    >
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="destructive"
          className={buttonClassName}
        >
          Hapus akun
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus akun ini?</AlertDialogTitle>
          <AlertDialogDescription>
            Akun, progres, catatan, dan materi tersimpan akan terhapus
            permanen dan tidak bisa dikembalikan. Ketik password kamu untuk
            konfirmasi.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-2">
          <Label htmlFor="profile-delete-password">Password</Label>
          <PasswordInput
            id="profile-delete-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "profile-delete-error" : undefined}
            className={inputClassName}
          />
          {error ? (
            <p
              id="profile-delete-error"
              role="alert"
              className="font-sans text-[13px] text-destructive"
            >
              {error}
            </p>
          ) : null}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={deleting}
            className="h-11 cursor-pointer rounded-lg border-input sm:h-10"
          >
            Batal
          </AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            disabled={deleting || password === ""}
            onClick={() => void handleDelete()}
            className={buttonClassName}
          >
            {deleting ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : null}
            {deleting ? "Menghapus" : "Hapus akun permanen"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
