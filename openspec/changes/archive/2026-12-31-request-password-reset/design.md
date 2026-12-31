# Design

## Context

O sistema utiliza Next.js App Router com `@supabase/ssr`, Server Actions em `src/app/auth/actions.ts`, validação Zod em `src/lib/auth/schemas.ts` e proteção de rotas centralizada em `src/proxy.ts` + `src/lib/auth/routes.ts`. Atualmente, `AUTH_ROUTES` contém `/login` e `/signup` e redireciona qualquer usuário autenticado para `/dashboard`. See `proposal.md` for motivation.

## Goals / Non-Goals

**Goals:**
- Permitir que o usuário solicite um e-mail de recuperação de senha a partir de `/login` -> `/esqueci-senha`.
- Processar o retorno PKCE do Supabase Auth em `/auth/callback` com proteção contra open redirect.
- Permitir que o usuário autenticado via link de recuperação defina uma nova senha em `/redefinir-senha` antes de seguir para `/dashboard`.
- Manter consistência visual com os formulários existentes (`auth-form.tsx`) e proteção contra enumeração de contas.

**Non-Goals:**
- Alteração de senha para usuário já logado dentro de configurações de perfil (fora do escopo desta change).
- Customização de template HTML de e-mail no Supabase (usa o template padrão do projeto Supabase).
- Fluxo via OTP numérico por e-mail; o fluxo usa o link padrão PKCE do Supabase Auth.

## Decisions

### 1. Nomenclatura das rotas e classificação em `src/lib/auth/routes.ts`
- **Decisão:** Usar `/esqueci-senha` (pública, incluída em `AUTH_ROUTES`), `/auth/callback` (pública, fora de `AUTH_ROUTES` e `PROTECTED_ROUTE_PREFIXES`) e `/redefinir-senha` (requer sessão ativa, mas **não** pertence a `AUTH_ROUTES` nem a `PROTECTED_ROUTE_PREFIXES` padrão — tratada explicitamente ou via helper `isPasswordResetRoute`).
- **Racional:** Usuários já logados que acessarem `/esqueci-senha` podem ser redirecionados para `/dashboard` como em `/login` e `/signup`. Porém, após `/auth/callback` trocar o `code` por uma sessão, o usuário **está autenticado**; se `/redefinir-senha` estivesse em `AUTH_ROUTES`, o `proxy.ts` o redirecionaria para `/dashboard` antes de ele redefinir a senha. Por outro lado, se um usuário **não autenticado** acessar `/redefinir-senha`, deve ser redirecionado para `/login`.
- **Alternativa considerada:** Usar rotas em inglês (`/forgot-password`, `/reset-password`). Descartada porque as rotas da aplicação seguem português (`/transacoes`, `/dividas`, `/patrimonio`, `/calendario`), mantendo `/auth/callback` apenas para o endpoint técnico de callback alinhado a `src/app/auth/actions.ts`.

### 2. Troca de código PKCE em `/auth/callback`
- **Decisão:** Criar `src/app/auth/callback/route.ts` (Route Handler `GET`) que lê `code` e `next` dos `searchParams`, valida `next` para aceitar apenas caminhos relativos internos (começando com `/` e não `//`), chama `supabase.auth.exchangeCodeForSession(code)` e redireciona para `next` (default `/redefinir-senha`). Em caso de ausência de `code` ou erro, redireciona para `/esqueci-senha?error=link-invalido`.
- **Racional:** O `@supabase/ssr` no Next.js App Router utiliza fluxo PKCE por padrão; a troca do `code` no servidor grava os cookies de sessão na resposta HTTP antes da renderização de `/redefinir-senha`.

### 3. Construção da URL de `redirectTo` em `resetPasswordForEmail`
- **Decisão:** Resolver a origem dinamicamente no servidor via `headers()` (`x-forwarded-host` / `host` e `x-forwarded-proto` / `https` ou `http` em localhost), com fallback para `NEXT_PUBLIC_SITE_URL`, montando `<origin>/auth/callback?next=/redefinir-senha`.
- **Racional:** Funciona automaticamente em desenvolvimento (`localhost:3000`), previews da Vercel e produção sem exigir configuração manual por ambiente, desde que a URL esteja autorizada no Supabase.

### 4. Prevenção de enumeração de e-mails
- **Decisão:** Na Server Action `requestPasswordResetAction`, mesmo se `supabase.auth.resetPasswordForEmail` retornar erro de usuário não encontrado (ou qualquer erro não crítico de envio), retornar sempre uma mensagem neutra de sucesso (`notice`), exceto quando o Supabase não estiver configurado no ambiente ou houver erro de validação de formato no Zod.
- **Racional:** Alinha-se ao comportamento já adotado em `signInAction` ("Avoid disclosing whether the email exists").

## Risks / Trade-offs

- **Configuração de Redirect URLs no Supabase:** Se `<origin>/auth/callback` não estiver na allowlist *Redirect URLs* do painel do Supabase Auth, o Supabase redirecionará para a Site URL padrão em vez de `/auth/callback`. → Mitigação: documentar em `tasks.md` a verificação/inclusão da URL no painel do Supabase.
- **Sessão ativa após clicar no link sem concluir a troca de senha:** Ao clicar no link de recuperação, o `exchangeCodeForSession` cria uma sessão válida. Se o usuário fechar `/redefinir-senha` e navegar para `/dashboard`, já estará autenticado. → Trade-off aceito pelo modelo padrão do Supabase Auth; a tela `/redefinir-senha` conclui o fluxo imediatamente após o callback.
