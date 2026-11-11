# Itten

Website da Itten, começando pela página de inscrição do webinar “Tecnologia para um futuro mais humano”.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

_Populate as you build — short repo map plus pointers to the source-of-truth file for DB schema, API contracts, theme files, etc._

## Architecture decisions

_Populate as you build — non-obvious choices a reader couldn't infer from the code (3-5 bullets)._

## Product

Landing page em português voltada a profissionais de saúde em geral, com formulário de inscrição por nome, profissão, país, WhatsApp e e-mail. As inscrições são armazenadas em PostgreSQL; não há envio automático de e-mail ou mensagens.

O formulário encaminha os campos `name`, `whatsapp` (número internacional, somente dígitos), `country` (código ISO, como BR ou PT), `email` e `profession` ao webhook da Kinbox pelo servidor. O país é selecionado antes do telefone, com Brasil (+55) como padrão; os números são interpretados e validados conforme o país. Configurar `KINBOX_WEBHOOK_URL` em Secrets; nunca incluir seu valor no frontend ou nos logs. Automações posteriores dependem do cenário configurado e publicado na Kinbox. A confirmação de sucesso só aparece após o webhook aceitar o envio; falhas preservam o registro e exibem aviso para tentar novamente.

Os CTAs “Quero me inscrever” devem levar ao formulário, nunca diretamente ao WhatsApp. Só após a resposta de sucesso da inscrição e do webhook, abrir a conversa com a confirmação preenchida: nome do webinar, data e horário, nome, profissão, país, celular e e-mail do inscrito, organizados em linhas. Usar os dados do envio confirmado também no link manual da tela de sucesso. O visitante ainda precisa enviá-la no WhatsApp. Os contatos de atendimento no topo, rodapé e botão flutuante são separados do fluxo de inscrição.

- Frontend: `artifacts/itten` (rota `/`).
- Captação: `POST /api/webinar/registrations`, definido no OpenAPI compartilhado.
- Inscrições: tabela `webinar_registrations`, sem endpoint público de listagem.
- Hero com vídeo fornecido pelo usuário e máscara laranja a 50%. A mídia fica no App Storage e é servida com suporte a byte ranges por `/api/webinar/hero-video`.
- Referência visual fornecida: https://sva.edu/admissions/learn-more-about-sva. Usar os logos da Itten, não os da SVA.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
