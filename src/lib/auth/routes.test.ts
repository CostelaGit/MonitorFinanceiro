import { describe, expect, it } from "vitest";
import { isAuthRoute, isProtectedRoute, isPublicRoute } from "./routes";

describe("auth route helpers", () => {
  it("treats /, /login, and /signup as public", () => {
    expect(isPublicRoute("/")).toBe(true);
    expect(isPublicRoute("/login")).toBe(true);
    expect(isPublicRoute("/signup")).toBe(true);

    expect(isProtectedRoute("/")).toBe(false);
    expect(isProtectedRoute("/login")).toBe(false);
    expect(isProtectedRoute("/signup")).toBe(false);
  });

  it("identifies auth routes correctly", () => {
    expect(isAuthRoute("/login")).toBe(true);
    expect(isAuthRoute("/signup")).toBe(true);
    expect(isAuthRoute("/")).toBe(false);
    expect(isAuthRoute("/dashboard")).toBe(false);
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
