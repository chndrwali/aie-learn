import { describe, expect, it } from "vitest";
import {
  RESET_PASSWORD_NOT_AVAILABLE_MESSAGE,
  mapForgotPasswordError,
} from "./forgot-password";

describe("mapForgotPasswordError", () => {
  it("memetakan error RESET_PASSWORD_DISABLED ke pesan ramah", () => {
    expect(
      mapForgotPasswordError({
        code: "RESET_PASSWORD_DISABLED",
        message: "Reset password isn't enabled",
      }),
    ).toBe(RESET_PASSWORD_NOT_AVAILABLE_MESSAGE);
  });

  it("memetakan pesan mentah Better Auth walau tanpa code", () => {
    expect(
      mapForgotPasswordError({ message: "Reset password isn't enabled" }),
    ).toBe(RESET_PASSWORD_NOT_AVAILABLE_MESSAGE);
  });

  it("meneruskan error lain apa adanya", () => {
    expect(mapForgotPasswordError({ message: "Too many requests" })).toBe(
      "Too many requests",
    );
  });

  it("fallback generik saat pesan kosong", () => {
    expect(mapForgotPasswordError({})).toBe(
      "Terjadi kesalahan. Silakan coba lagi.",
    );
  });
});
