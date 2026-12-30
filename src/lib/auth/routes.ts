export const PUBLIC_ROUTES = ["/", "/login", "/signup"] as const;

export const AUTH_ROUTES = ["/login", "/signup"] as const;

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

export function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function isPublicRoute(pathname: string): boolean {
  if (pathname === "/") return true;
  return isAuthRoute(pathname);
}
