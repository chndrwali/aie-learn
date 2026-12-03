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
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { signIn, signUp } from "@/lib/auth-client";
import type { LoginFormValues, RegisterFormValues } from "@/lib/form-schema";
import { getSafeCallbackUrl } from "@/lib/safe-redirect";
import {
  loginFormSchema,
  mapAuthServerError,
  registerFormSchema,
} from "@/modules/auth/ui/form/form-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

type AuthFormProps = {
  variant: "login" | "register";
  // Tujuan setelah login (dari ?callbackURL=...). Disanitasi dengan
  // getSafeCallbackUrl; hanya dipakai varian login.
  callbackURL?: string;
};

const variantConfig = {
  login: {
    title: "Masuk",
    description: "Masuk untuk membuka materi.",
    submitLabel: "Masuk",
    footerText: "Belum punya akun?",
    footerLinkText: "Daftar",
    footerLinkHref: "/register",
  },
  register: {
    title: "Daftar",
    description: "Buat akun untuk mulai belajar.",
    submitLabel: "Daftar",
    footerText: "Sudah punya akun?",
    footerLinkText: "Masuk",
    footerLinkHref: "/login",
  },
} as const;

const inputClassName = "h-11 rounded-lg bg-card md:h-10";

export const AuthForm = ({ variant, callbackURL }: AuthFormProps) => {
  const isLogin = variant === "login";
  const config = variantConfig[variant];

  const router = useRouter();
  const [error, setError] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  const form = useForm<LoginFormValues | RegisterFormValues>({
    resolver: zodResolver(isLogin ? loginFormSchema : registerFormSchema),
    defaultValues: {
      email: "",
      password: "",
      ...(isLogin ? { remember: true } : { name: "" }),
    },
  });

  const onSubmit = async (values: LoginFormValues | RegisterFormValues) => {
    setError(undefined);

    if (isLogin) {
      const loginValues = values as LoginFormValues;
      const safeCallbackUrl = getSafeCallbackUrl(callbackURL);
      await signIn.email(
        {
          email: loginValues.email,
          password: loginValues.password,
          rememberMe: loginValues.remember ?? true,
          callbackURL: safeCallbackUrl,
        },
        {
          onRequest: () => setLoading(true),
          onSuccess: () => {
            setLoading(false);
            toast.success("Berhasil masuk.");
            router.push(safeCallbackUrl);
          },
          onError: (ctx) => {
            setLoading(false);
            setError(mapAuthServerError(ctx.error));
          },
          onSettled: () => setLoading(false),
        },
      );
    } else {
      const registerValues = values as RegisterFormValues;
      await signUp.email(
        {
          email: registerValues.email,
          password: registerValues.password,
          name: registerValues.name,
          callbackURL: "/login",
        },
        {
          onRequest: () => setLoading(true),
          onSuccess: () => {
            setLoading(false);
            toast.success("Akun dibuat. Masuk untuk mulai belajar.");
            router.push("/login");
          },
          onError: (ctx) => {
            setLoading(false);
            setError(mapAuthServerError(ctx.error));
          },
          onSettled: () => setLoading(false),
        },
      );
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-[-0.01em]">
        {config.title}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {config.description}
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
          {!isLogin && (
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">Nama</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      autoComplete="name"
                      disabled={loading}
                      className={inputClassName}
                    />
                  </FormControl>
                  <FormMessage className="text-[13px]" />
                </FormItem>
              )}
            />
          )}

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
                    className={inputClassName}
                  />
                </FormControl>
                <FormMessage className="text-[13px]" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">Password</FormLabel>
                <FormControl>
                  <PasswordInput
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    name={field.name}
                    autoComplete={
                      isLogin ? "current-password" : "new-password"
                    }
                    required
                    disabled={loading}
                    className={inputClassName}
                  />
                </FormControl>
                {!isLogin && (
                  <FormDescription className="text-[13px]">
                    Minimal 8 karakter.
                  </FormDescription>
                )}
                <FormMessage className="text-[13px]" />
              </FormItem>
            )}
          />

          {isLogin && (
            <div className="flex items-center justify-between gap-4">
              <FormField
                control={form.control}
                name="remember"
                render={({ field }) => (
                  <FormItem className="space-y-0">
                    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value ?? false}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          name={field.name}
                          disabled={loading}
                          className="size-[18px] shrink-0 rounded border-input accent-[var(--primary)]"
                        />
                      </FormControl>
                      Ingat saya
                    </label>
                  </FormItem>
                )}
              />
              <Link
                href="/forgot-password"
                className="flex min-h-11 items-center rounded-md px-1 text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                Lupa password
              </Link>
            </div>
          )}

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
              config.submitLabel
            )}
          </Button>

          <p className="text-sm text-muted-foreground">
            {config.footerText}{" "}
            <Link
              href={config.footerLinkHref}
              className="font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              {config.footerLinkText}
            </Link>
          </p>
        </form>
      </Form>
    </div>
  );
};
