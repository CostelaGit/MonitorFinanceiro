export const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/signup",
  "/esqueci-senha",
  "/auth/callback",
] as const;

export const AUTH_ROUTES = ["/login", "/signup", "/esqueci-senha"] as const;

export const PASSWORD_RESET_ROUTE = "/redefinir-senha";

export const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/transacoes",
  "/dividas",
  "/patrimonio",
  "/calendario",
] as const;

export const DEFAULT_AUTHENTICATED_ROUTE = "/dashboard";

export function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function isPasswordResetRoute(pathname: string): boolean {
  return (
    pathname === PASSWORD_RESET_ROUTE ||
    pathname.startsWith(`${PASSWORD_RESET_ROUTE}/`)
  );
}

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function isPublicRoute(pathname: string): boolean {
  if (pathname === "/" || pathname === "/auth/callback") return true;
  return isAuthRoute(pathname);
}
