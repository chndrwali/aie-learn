"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  AdminError,
  AdminPageShell,
  AdminSkeleton,
  formatAdminDate,
} from "./admin-shared";

type PendingAction =
  | { kind: "role"; userId: string; label: string; role: "user" | "admin" }
  | { kind: "ban"; userId: string; label: string; banned: boolean };

export default function AdminUsers() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { user: currentUser } = useCurrentUser();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<PendingAction | null>(null);

  const query = useQuery(
    trpc.admin.users.queryOptions({ search, page, pageSize: 20 }),
  );

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: trpc.admin.users.queryKey() });

  const roleMutation = useMutation(
    trpc.admin.setUserRole.mutationOptions({
      onSuccess: async () => {
        toast.success("Peran pengguna diperbarui.");
        await invalidate();
      },
      onError: () => toast.error("Gagal mengubah peran. Coba lagi."),
    }),
  );
  const banMutation = useMutation(
    trpc.admin.setUserBanned.mutationOptions({
      onSuccess: async (_data, variables) => {
        toast.success(
          variables.banned
            ? "Pengguna diblokir."
            : "Blokir pengguna dibuka.",
        );
        await invalidate();
      },
      onError: () => toast.error("Gagal mengubah blokir. Coba lagi."),
    }),
  );
  const isMutating = roleMutation.isPending || banMutation.isPending;

  const confirmPending = () => {
    if (!pending) return;
    if (pending.kind === "role") {
      roleMutation.mutate({ userId: pending.userId, role: pending.role });
    } else {
      banMutation.mutate({ userId: pending.userId, banned: pending.banned });
    }
    setPending(null);
  };

  return (
    <AdminPageShell
      title="Pengguna"
      description="Daftar akun terdaftar beserta materi yang sudah diselesaikan. Peran dan blokir bisa diubah dari sini, kecuali untuk akunmu sendiri."
    >
      <form
        className="flex max-w-md gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setSearch(searchInput.trim());
        }}
      >
        <div className="flex-1">
          <label htmlFor="admin-user-search" className="sr-only">
            Cari pengguna berdasarkan nama atau email
          </label>
          <Input
            id="admin-user-search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Cari nama atau email"
            className="h-11 bg-card lg:h-10"
          />
        </div>
        <Button type="submit" variant="outline" className="h-11 lg:h-10">
          Cari
        </Button>
      </form>

      {query.isPending ? (
        <AdminSkeleton />
      ) : query.isError || !query.data ? (
        <AdminError onRetry={() => void query.refetch()} />
      ) : query.data.users.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm font-medium">
            {search
              ? "Tidak ada pengguna yang cocok."
              : "Belum ada pengguna terdaftar."}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {search
              ? "Coba kata kunci lain, misalnya sebagian alamat email."
              : "Pengguna tampil di sini setelah mendaftar."}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <Table className="min-w-[760px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Pengguna</TableHead>
                  <TableHead>Tanggal daftar</TableHead>
                  <TableHead className="text-right">Materi selesai</TableHead>
                  <TableHead>Peran</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <span className="sr-only">Aksi</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data.users.map((user) => {
                  const isSelf = user.id === currentUser?.id;
                  const label = user.name || user.email || "Pengguna ini";
                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <span className="block font-medium">
                          {user.name || "Tanpa nama"}
                          {isSelf ? (
                            <span className="ml-2 text-[13px] font-normal text-muted-foreground">
                              Kamu
                            </span>
                          ) : null}
                        </span>
                        <span className="block text-[13px] text-muted-foreground">
                          {user.email || "Tanpa email"}
                        </span>
                      </TableCell>
                      <TableCell className="tabular-nums">
                        {formatAdminDate(user.createdAt)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {user.completedCount}
                      </TableCell>
                      <TableCell>
                        {user.role === "admin" ? "Admin" : "Pengguna"}
                      </TableCell>
                      <TableCell>
                        {user.banned ? (
                          <span className="font-medium text-destructive">
                            Diblokir
                          </span>
                        ) : (
                          "Aktif"
                        )}
                      </TableCell>
                      <TableCell>
                        {isSelf ? (
                          <span className="text-[13px] text-muted-foreground">
                            Akun sendiri
                          </span>
                        ) : (
                          <div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={isMutating}
                              onClick={() =>
                                setPending({
                                  kind: "role",
                                  userId: user.id,
                                  label,
                                  role:
                                    user.role === "admin" ? "user" : "admin",
                                })
                              }
                            >
                              {user.role === "admin"
                                ? "Jadikan pengguna"
                                : "Jadikan admin"}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={isMutating}
                              className={
                                user.banned
                                  ? undefined
                                  : "text-destructive hover:text-destructive"
                              }
                              onClick={() =>
                                setPending({
                                  kind: "ban",
                                  userId: user.id,
                                  label,
                                  banned: !user.banned,
                                })
                              }
                            >
                              {user.banned ? "Buka blokir" : "Blokir"}
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between gap-4 text-sm">
            <p className="text-muted-foreground tabular-nums">
              Halaman {query.data.page} dari {query.data.totalPages}, total{" "}
              {query.data.total} pengguna
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={query.data.page <= 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                Sebelumnya
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={query.data.page >= query.data.totalPages}
                onClick={() => setPage((value) => value + 1)}
              >
                Berikutnya
              </Button>
            </div>
          </div>
        </>
      )}

      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pending?.kind === "role"
                ? pending.role === "admin"
                  ? "Jadikan admin?"
                  : "Turunkan jadi pengguna?"
                : pending?.banned
                  ? "Blokir pengguna ini?"
                  : "Buka blokir pengguna ini?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pending?.kind === "role"
                ? pending.role === "admin"
                  ? `${pending.label} akan bisa membuka halaman admin dan mengelola pengguna lain.`
                  : `${pending.label} tidak akan bisa lagi membuka halaman admin.`
                : pending?.banned
                  ? `${pending.label} tidak akan bisa masuk sampai blokirnya dibuka.`
                  : `${pending?.label} akan bisa masuk lagi.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmPending}>
              Ya, lanjutkan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminPageShell>
  );
}
