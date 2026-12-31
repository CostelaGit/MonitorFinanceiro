import { describe, expect, it } from "vitest";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from "./schemas";

describe("auth validation schemas", () => {
  it("validates login credentials", () => {
    const valid = loginSchema.safeParse({
      email: "user@example.com",
      password: "secret",
    });
    expect(valid.success).toBe(true);

    const invalid = loginSchema.safeParse({
      email: "invalid-email",
      password: "",
    });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      const fields = invalid.error.flatten().fieldErrors;
      expect(fields.email?.length).toBeGreaterThan(0);
      expect(fields.password?.length).toBeGreaterThan(0);
    }
  });

  it("validates signup credentials and password confirmation", () => {
    const valid = signupSchema.safeParse({
      email: "user@example.com",
      password: "password123",
      confirmPassword: "password123",
    });
    expect(valid.success).toBe(true);

    const mismatch = signupSchema.safeParse({
      email: "user@example.com",
      password: "password123",
      confirmPassword: "differentpassword",
    });
    expect(mismatch.success).toBe(false);
    if (!mismatch.success) {
      expect(mismatch.error.flatten().fieldErrors.confirmPassword).toEqual([
        "As senhas não coincidem.",
      ]);
    }
  });

  it("rejects short signup passwords", () => {
    const shortPwd = signupSchema.safeParse({
      email: "user@example.com",
      password: "123",
      confirmPassword: "123",
    });
    expect(shortPwd.success).toBe(false);
  });

  it("validates forgot password email", () => {
    expect(forgotPasswordSchema.safeParse({ email: "user@example.com" }).success).toBe(
      true
    );

    const invalid = forgotPasswordSchema.safeParse({ email: "invalid" });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.flatten().fieldErrors.email?.length).toBeGreaterThan(0);
    }
  });

  it("validates reset password and confirmation", () => {
    expect(
      resetPasswordSchema.safeParse({
        password: "newpassword123",
        confirmPassword: "newpassword123",
      }).success
    ).toBe(true);

    const shortPwd = resetPasswordSchema.safeParse({
      password: "123",
      confirmPassword: "123",
    });
    expect(shortPwd.success).toBe(false);

    const mismatch = resetPasswordSchema.safeParse({
      password: "newpassword123",
      confirmPassword: "differentpassword",
    });
    expect(mismatch.success).toBe(false);
    if (!mismatch.success) {
      expect(mismatch.error.flatten().fieldErrors.confirmPassword).toEqual([
        "As senhas não coincidem.",
      ]);
    }
  });
});
