# Tasks

## 1. Rotas, Proxy e Schemas de Autenticação

- [x] 1.1 Atualizar `src/lib/auth/routes.ts` para incluir `/esqueci-senha` em `AUTH_ROUTES`/`PUBLIC_ROUTES`, `/auth/callback` como rota pública e adicionar helper para `/redefinir-senha`, atualizando `src/lib/auth/routes.test.ts` e verificando que `npm test -- src/lib/auth/routes.test.ts` passa.
- [x] 1.2 Atualizar `src/proxy.ts` para redirecionar usuários não autenticados que acessarem `/redefinir-senha` para `/login` e permitir que usuários com sessão de recuperação acessem `/redefinir-senha` sem serem redirecionados para `/dashboard`, verificando a lógica via build/typecheck (`npx tsc --noEmit`).
- [x] 1.3 Adicionar `forgotPasswordSchema` e `resetPasswordSchema` em `src/lib/auth/schemas.ts`, cobrir validação de e-mail, senha mínima e confirmação em `src/lib/auth/schemas.test.ts` e verificar que `npm test -- src/lib/auth/schemas.test.ts` passa.

## 2. Server Actions e Callback PKCE

- [x] 2.1 Implementar `requestPasswordResetAction` em `src/app/auth/actions.ts` usando `supabase.auth.resetPasswordForEmail` com `redirectTo` apontando para `<origin>/auth/callback?next=/redefinir-senha` e retorno neutro sem expor existência de conta, verificando `npx tsc --noEmit`.
- [x] 2.2 Implementar `updatePasswordAction` em `src/app/auth/actions.ts` validando com `resetPasswordSchema`, chamando `supabase.auth.updateUser({ password })` e redirecionando para `/dashboard`, verificando `npx tsc --noEmit`.
- [x] 2.3 Criar `src/app/auth/callback/route.ts` para validar o parâmetro `next` (apenas caminhos relativos internos), trocar `code` por sessão via `supabase.auth.exchangeCodeForSession(code)` e redirecionar para `/redefinir-senha` (ou `/esqueci-senha?error=link-invalido` em caso de falha), verificando `npx tsc --noEmit`.

## 3. Interface de Usuário (/login, /esqueci-senha, /redefinir-senha)

- [x] 3.1 Adicionar link "Esqueci minha senha?" apontando para `/esqueci-senha` no modo `login` de `src/components/auth/auth-form.tsx` e verificar visualmente a renderização em `/login`.
- [x] 3.2 Criar componente de formulário e página `src/app/esqueci-senha/page.tsx` conectados a `requestPasswordResetAction` (incluindo exibição de erro quando `?error=link-invalido` estiver presente) e verificar que a página carrega sem erros.
- [x] 3.3 Criar componente de formulário e página `src/app/redefinir-senha/page.tsx` conectados a `updatePasswordAction` e verificar que a página carrega sem erros.

## 4. Verificação Final e Configuração Supabase

- [x] 4.1 Executar a suíte de testes e verificação de build (`npm test` e `npm run build`) confirmando que todos os testes e o build passam sem erros.
- [x] 4.2 Conferir que `<origin>/auth/callback` (local e produção) está configurado em *Redirect URLs* no painel do Supabase Auth e testar o fluxo completo manualmente (solicitar reset -> clicar no link do e-mail -> definir nova senha -> entrar no `/dashboard`).
