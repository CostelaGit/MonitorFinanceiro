# Proposal

## Why

Atualmente, usuários do MonitorFinanceiro que esquecem sua senha não conseguem recuperar o acesso à conta pela interface da aplicação, ficando bloqueados fora do sistema. Adicionar o fluxo completo de solicitação e redefinição de senha via Supabase Auth resolve esse bloqueio sem intervenção manual.

## What Changes

- Adicionar link "Esqueci minha senha" no formulário de login (`/login`) direcionando para `/esqueci-senha`.
- Criar página pública `/esqueci-senha` com formulário de e-mail e Server Action que aciona `supabase.auth.resetPasswordForEmail` com `redirectTo` apontando para o callback de recuperação, exibindo mensagem neutra de confirmação (sem revelar se o e-mail existe).
- Criar rota de callback `/auth/callback` para trocar o código PKCE (`code`) por sessão autenticada no servidor e redirecionar para `/redefinir-senha`.
- Criar página `/redefinir-senha` com formulário de nova senha e confirmação + Server Action que chama `supabase.auth.updateUser({ password })` e redireciona para `/dashboard`.
- Atualizar `src/lib/auth/routes.ts` e `src/proxy.ts` para liberar `/esqueci-senha`, `/auth/callback` e `/redefinir-senha` conforme o estado de autenticação, sem redirecionar prematuramente o usuário durante a recuperação de senha.

## Capabilities

### New Capabilities

### Modified Capabilities
- `user-auth`: Adicionar requisito de recuperação de senha (solicitar envio de link de redefinição por e-mail sem exposição de existência da conta, validar callback de recuperação e permitir definir nova senha) e atualizar o requisito de rotas públicas para incluir `/esqueci-senha`, `/redefinir-senha` e `/auth/callback`.

## Impact

- **Rotas e Proxy:** `src/lib/auth/routes.ts`, `src/proxy.ts`, novas rotas `src/app/esqueci-senha/page.tsx`, `src/app/redefinir-senha/page.tsx` e `src/app/auth/callback/route.ts`.
- **Auth Actions e Schemas:** `src/app/auth/actions.ts`, `src/lib/auth/schemas.ts`, `src/components/auth/auth-form.tsx` e novo(s) componente(s) de formulário de recuperação/redefinição.
- **Testes:** `src/lib/auth/routes.test.ts` e `src/lib/auth/schemas.test.ts`.
- **Configuração externa (Supabase):** URL de redirecionamento (`<origin>/auth/callback`) deve estar permitida em *Redirect URLs* no painel do Supabase Auth.
