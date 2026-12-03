import { z } from "zod";

/**
 * Schema form auth dengan pesan Bahasa Indonesia (design.md bagian 7.9).
 * Aturannya sama persis dengan lib/form-schema.ts, hanya pesannya yang
 * diterjemahkan supaya error tampil sesuai kosakata UI. Kalau aturan di
 * lib berubah, samakan di sini.
 */
export const loginFormSchema = z.object({
  email: z
    .string()
    .email("Email belum valid. Periksa lagi alamat email kamu."),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter. Tambahkan karakter lagi."),
  remember: z.boolean().optional(),
});

export const registerFormSchema = loginFormSchema.extend({
  name: z.string().min(2, "Nama minimal 2 karakter. Tulis nama kamu."),
});

export const forgotPasswordFormSchema = z.object({
  email: z
    .string()
    .email("Email belum valid. Periksa lagi alamat email kamu."),
});

export const resetPasswordFormSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password minimal 8 karakter. Tambahkan karakter lagi."),
    confirmPassword: z
      .string()
      .min(8, "Ulangi password minimal 8 karakter."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Ulangi password belum sama. Ketik ulang password barunya.",
    path: ["confirmPassword"],
  });

type AuthServerError = {
  message?: string;
  code?: string;
};

/**
 * Pesan error server auth dalam Bahasa Indonesia. Pesan mentah Better Auth
 * berbahasa Inggris dan tidak ditampilkan ke pengguna.
 */
export function mapAuthServerError(error: AuthServerError): string {
  const message = error.message ?? "";
  if (
    error.code === "INVALID_EMAIL_OR_PASSWORD" ||
    message.includes("Invalid email or password")
  ) {
    return "Email atau password salah. Periksa lagi, lalu coba masuk kembali.";
  }
  if (
    error.code === "USER_ALREADY_EXISTS" ||
    message.includes("already exists") ||
    message.includes("already registered")
  ) {
    return "Email ini sudah terdaftar. Masuk saja, atau pakai email lain.";
  }
  if (
    message.includes("token") ||
    message.includes("Token") ||
    error.code === "INVALID_TOKEN"
  ) {
    return "Tautan reset tidak berlaku atau sudah kedaluwarsa. Minta tautan baru dari halaman lupa password.";
  }
  return "Terjadi kesalahan. Coba lagi sebentar lagi.";
}
