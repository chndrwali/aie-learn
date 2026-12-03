// Pesan ramah saat reset password belum tersedia (Resend ditunda,
// keputusan Candra 30 Nov 2026). Better Auth mengembalikan error
// RESET_PASSWORD_DISABLED ("Reset password isn't enabled") karena
// `sendResetPassword` belum dikonfigurasi di lib/auth.ts — jangan
// tampilkan pesan mentah itu ke pengguna.
export const RESET_PASSWORD_NOT_AVAILABLE_MESSAGE =
  "Reset password lewat email segera hadir. Sementara ini, hubungi admin di chndrwali@gmail.com untuk bantuan.";

export function mapForgotPasswordError(error: {
  message?: string;
  code?: string;
}): string {
  if (
    error.code === "RESET_PASSWORD_DISABLED" ||
    (error.message ?? "").includes("Reset password isn't enabled")
  ) {
    return RESET_PASSWORD_NOT_AVAILABLE_MESSAGE;
  }
  return error.message || "Terjadi kesalahan. Silakan coba lagi.";
}
