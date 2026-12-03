"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { requestPasswordReset } from "@/lib/auth-client";
import type { ForgotPasswordFormValues } from "@/lib/form-schema";
import { mapForgotPasswordError } from "@/modules/auth/lib/forgot-password";
import { forgotPasswordFormSchema } from "@/modules/auth/ui/form/form-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

/**
 * Lupa password (design.md bagian 0 dan 7.9). Copy tidak menjanjikan email
 * terkirim selama pengiriman email belum aktif. Error
 * RESET_PASSWORD_DISABLED dipetakan ke pesan ramah oleh
 * modules/auth/lib/forgot-password.ts.
 */
export const ForgotPasswordForm = () => {
  const [error, setError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setError(undefined);

    await requestPasswordReset(
      {
        email: values.email,
        redirectTo: "/reset-password",
      },
      {
        onRequest: () => setLoading(true),
        onSuccess: () => {
          setLoading(false);
          setSuccess(true);
        },
        onError: (ctx) => {
          setLoading(false);
          setError(mapForgotPasswordError(ctx.error));
        },
        onSettled: () => setLoading(false),
      },
    );
  };

  if (success) {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.01em]">
          Permintaan diterima
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Kalau email itu terdaftar dan pengiriman email aktif, tautan untuk
          membuat password baru akan dikirim ke email tersebut. Periksa kotak
          masuk dan folder spam.
        </p>
        <Button
          asChild
          variant="outline"
          className="mt-6 h-11 w-full rounded-lg border-input md:h-10"
        >
          <Link href="/login">Kembali ke halaman masuk</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-[-0.01em]">
        Lupa password
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Masukkan email akun kamu untuk meminta tautan membuat password baru.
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
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">Email</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    disabled={loading}
                    className="h-11 rounded-lg bg-card md:h-10"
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
              "Minta tautan reset"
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
