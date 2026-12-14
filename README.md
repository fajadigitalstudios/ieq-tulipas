# IEQ Tulipas — site e app

Site e app (PWA) da Igreja do Evangelho Quadrangular Tulipas, Jundiaí - SP.
Primeiro projeto da linha **Tessalônica**: cada igreja nova é uma cópia adaptada deste.

- **Next.js 16** (App Router, `src/`) + **Tailwind 4**
- **Supabase** (projeto `ieq-tulipas`, São Paulo): banco, login, arquivos
- **Vercel**: prévias por branch e produção

## Rodar no computador

```powershell
npm install
copy .env.example .env.local   # e preencha
npm run dev
```

Abra http://localhost:3000.

## Variáveis de ambiente

| Nome | Onde pegar |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → API Keys (chave `sb_publishable_...`) |
| `NEXT_PUBLIC_SITE_URL` | Domínio do site (na Vercel: o domínio oficial) |

A chave secreta do Supabase **não** é usada pelo site. Nunca coloque chaves em arquivos que vão para o GitHub.

## Estrutura

```
src/
  config/igreja.ts        ← tudo que muda de uma igreja para outra
  app/                    ← páginas (uma pasta por endereço)
  components/             ← peças visuais
  lib/
    supabase/             ← conexão com o banco + tipos gerados
    acoes/                ← formulários (inscrição, oração, documentos, conta, painel)
    auth.ts, dados.ts, tempo.ts, horarios.ts
  proxy.ts                ← renova a sessão e protege /perfil, /painel, /estudar/meus-documentos
supabase/
  migrations/             ← esquema do banco, em ordem
  seed.sql                ← dados de demonstração (todos com demo = true)
public/marca/             ← logos
```

## Banco de dados

- Toda tabela tem **RLS** (regras de acesso). Visitantes só leem o que está publicado.
- Colunas sensíveis ficam escondidas: autor de pedido de oração/testemunho, resposta certa do quiz e conteúdo de aula (liberado pela função `conteudo_aula` para quem está matriculado).
- Inscrição com vagas: a função `inscrever` trava o evento/turma e garante a última vaga; quem chega depois entra na lista de espera. `cancelar_inscricao` promove o primeiro da fila.
- Papéis: `admin`, `editor`, `moderador`, `instrutor`, `lider`. Contas novas não têm papel. Só um admin concede papéis, pela função `definir_papel`, que fica registrada em `auditoria`.

### Primeiro administrador

Depois de criar sua conta no site, rode uma vez no SQL Editor do Supabase:

```sql
insert into public.papeis_usuarios (user_id, papel)
select id, 'admin' from auth.users where email = 'SEU_EMAIL_AQUI';
```

### Novas mudanças no banco

Crie um arquivo em `supabase/migrations/` com data no nome e aplique pelo Supabase. Depois atualize os tipos:

```powershell
npx supabase gen types typescript --project-id fuhzlyxgkxhhlwgumnad > src/lib/supabase/database.types.ts
```

### Dados de demonstração

Tudo que veio do `seed.sql` tem `demo = true` e aparece com uma faixa amarela no site. Quando a igreja validar um conteúdo, troque pelo texto oficial e marque `demo = false`.

## Login

- Google (botão principal) e e-mail/senha, com confirmação e recuperação por e-mail.
- Configurar no Supabase → Authentication:
  - **URL Configuration**: Site URL = domínio oficial; Redirect URLs = `https://SEU_DOMINIO/**`, `https://*-SEU_TIME.vercel.app/**` e `http://localhost:3000/**`
  - **Providers → Google**: Client ID e Secret criados no Google Cloud Console
  - **SMTP**: um provedor de e-mail (ex.: Resend); sem isso o Supabase limita a poucos e-mails por hora
  - **Email Templates**: os links devem apontar para `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=...&next=...`

## Publicar na Vercel

1. Vercel → Add New → Project → importar o repositório `ieq-tulipas`.
2. Em Environment Variables, cadastrar as 3 variáveis acima (Preview e Production).
3. Cada push gera uma prévia. Produção só quando a versão for aprovada.

As prévias não aparecem no Google (`robots.txt` bloqueia fora de produção).

## Backup

O plano grátis do Supabase não tem backup diário com restauração. Antes de lançar, faça um backup manual (`npx supabase db dump`) e guarde fora do GitHub.

## Logos

`scripts/recortar-logos.cjs` remove a margem vazia das imagens em `public/marca`.

## Etapas

- **Etapa 1 (esta)**: estrutura completa, todas as páginas, login, regras de acesso, moderação, QR Code, quiz, jogo da memória, Área Kids, planos de leitura, Faculdade com matrícula e progresso, documentos pessoais.
- **Etapa 2**: editor de conteúdo no painel, game show ao vivo, leitor da Bíblia (depende de licenças), notificações, Pix validado.
- **Etapa 3**: idiomas (en, es, fr, ht, ar), teste de carga para 1000 pessoas, transcrição e referências automáticas das pregações.
