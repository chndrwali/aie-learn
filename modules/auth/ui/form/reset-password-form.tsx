"use client";

import { PasswordInput } from "@/components/custom/password-input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Spinner } from "@/components/ui/spinner";
import { resetPassword } from "@/lib/auth-client";
import type { ResetPasswordFormValues } from "@/lib/form-schema";
import {
  mapAuthServerError,
  resetPasswordFormSchema,
} from "@/modules/auth/ui/form/form-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

const inputClassName = "h-11 rounded-lg bg-card md:h-10";

/**
 * Reset password (design.md bagian 7.9): kolom 400px dari layout auth,
 * label terlihat, error Bahasa Indonesia, dan varian tautan tidak berlaku.
 */
export const ResetPasswordForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [error, setError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    if (!token) {
      setError(
        "Tautan reset tidak berlaku. Minta tautan baru dari halaman lupa password.",
      );
      return;
    }

    setError(undefined);

    await resetPassword(
      {
        newPassword: values.password,
        token,
      },
      {
        onRequest: () => setLoading(true),
        onSuccess: () => {
          setLoading(false);
          setSuccess(true);
          toast.success("Password baru tersimpan.");
        },
        onError: (ctx) => {
          setLoading(false);
          setError(mapAuthServerError(ctx.error));
        },
        onSettled: () => setLoading(false),
      },
    );
  };

  if (!token) {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.01em]">
          Tautan sudah tidak berlaku
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Minta tautan reset baru dari halaman lupa password.
        </p>
        <Button
          asChild
          className="mt-6 h-11 w-full rounded-lg hover:bg-primary-hover md:h-10"
        >
          <Link href="/forgot-password">Minta tautan baru</Link>
        </Button>
      </div>
    );
  }

  if (success) {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.01em]">
          Password baru tersimpan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Password baru dipakai untuk masuk berikutnya.
        </p>
        <Button
          type="button"
          onClick={() => router.push("/login")}
          className="mt-6 h-11 w-full rounded-lg hover:bg-primary-hover md:h-10"
        >
          Masuk
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-[-0.01em]">
        Buat password baru
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Password baru dipakai untuk masuk berikutnya.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-6 space-y-4"
          noValidate
        >
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">
                  Password baru
                </FormLabel>
                <FormControl>
                  <PasswordInput
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    name={field.name}
                    autoComplete="new-password"
                    required
                    disabled={loading}
                    className={inputClassName}
                  />
                </FormControl>
                <FormDescription className="text-[13px]">
                  Minimal 8 karakter.
                </FormDescription>
                <FormMessage className="text-[13px]" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">
                  Ulangi password baru
                </FormLabel>
                <FormControl>
                  <PasswordInput
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    name={field.name}
                    autoComplete="new-password"
                    required
                    disabled={loading}
                    className={inputClassName}
                  />
                </FormControl>
                <FormMessage className="text-[13px]" />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={loading}
            className="h-11 w-full rounded-lg hover:bg-primary-hover md:h-10"
          >
            {loading ? (
              <>
                <Spinner aria-hidden />
                Memproses
              </>
            ) : (
              "Simpan password baru"
            )}
          </Button>

          <p className="text-sm text-muted-foreground">
            Ingat password kamu?{" "}
            <Link
              href="/login"
              className="font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              Kembali ke halaman masuk
            </Link>
          </p>
        </form>
      </Form>
    </div>
  );
};
