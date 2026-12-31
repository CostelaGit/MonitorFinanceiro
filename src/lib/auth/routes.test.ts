import { describe, expect, it } from "vitest";
import {
  isAuthRoute,
  isPasswordResetRoute,
  isProtectedRoute,
  isPublicRoute,
} from "./routes";

describe("auth route helpers", () => {
  it("treats /, /login, /signup, /esqueci-senha, and /auth/callback as public", () => {
    expect(isPublicRoute("/")).toBe(true);
    expect(isPublicRoute("/login")).toBe(true);
    expect(isPublicRoute("/signup")).toBe(true);
    expect(isPublicRoute("/esqueci-senha")).toBe(true);
    expect(isPublicRoute("/auth/callback")).toBe(true);

    expect(isProtectedRoute("/")).toBe(false);
    expect(isProtectedRoute("/login")).toBe(false);
    expect(isProtectedRoute("/signup")).toBe(false);
    expect(isProtectedRoute("/esqueci-senha")).toBe(false);
    expect(isProtectedRoute("/auth/callback")).toBe(false);
    expect(isProtectedRoute("/redefinir-senha")).toBe(false);
  });

  it("identifies auth routes correctly", () => {
    expect(isAuthRoute("/login")).toBe(true);
    expect(isAuthRoute("/signup")).toBe(true);
    expect(isAuthRoute("/esqueci-senha")).toBe(true);
    expect(isAuthRoute("/auth/callback")).toBe(false);
    expect(isAuthRoute("/redefinir-senha")).toBe(false);
    expect(isAuthRoute("/")).toBe(false);
    expect(isAuthRoute("/dashboard")).toBe(false);
  });

  it("identifies password reset route correctly", () => {
    expect(isPasswordResetRoute("/redefinir-senha")).toBe(true);
    expect(isPasswordResetRoute("/login")).toBe(false);
    expect(isPasswordResetRoute("/esqueci-senha")).toBe(false);
  });

  it("protects application routes and subpaths", () => {
    expect(isProtectedRoute("/dashboard")).toBe(true);
    expect(isProtectedRoute("/transacoes")).toBe(true);
    expect(isProtectedRoute("/transacoes/nova")).toBe(true);
    expect(isProtectedRoute("/dividas")).toBe(true);
    expect(isProtectedRoute("/patrimonio")).toBe(true);
    expect(isProtectedRoute("/calendario")).toBe(true);
  });
});
