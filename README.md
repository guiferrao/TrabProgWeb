# RuralStream — Trabalho de Desenvolvimento Web

Plataforma de compartilhamento de vídeos em formato vertical focada em conectar prestadores de serviços e clientes, desenvolvida com **AdonisJS 6**, **TypeScript**, **Edge.js**, **Tailwind CSS**, **Lucid ORM** e **SQLite**.

---

## Funcionalidades Implementadas

- **Autenticação e Controle de Acesso:** Cadastro com escolha de perfil (Cliente ou Prestador de Serviços), login por sessão, validação de formulários com **VineJS** e proteção de rotas via middlewares (`auth`, `guest`, `provider` e `admin`).
- **Feed Vertical e Busca:** Listagem de vídeos com pré-visualização mutada ao passar o cursor (*hover*) e filtro de pesquisa por título, tags ou usuários.
- **Upload e Gestão de Vídeos:** Envio de vídeos (restrito a prestadores), página de detalhes com contador de visualizações e exclusão física/lógica pelo autor ou administrador.
- **Perfis de Usuário:** Perfil privado (`/perfil`), edição de dados e foto de avatar (`/perfil/editar`) e vitrine pública (`/perfil/:username`).
- **Mensagens e Chat Flutuante:** Sistema completo de propostas vinculadas aos vídeos (`/mensagens`) integrado a um widget persistente estilo Messenger no canto inferior direito (`messages_dock.edge`), com agrupamento de conversas, histórico em balões, respostas assíncronas via `fetch` e indicador visual de mensagens não lidas.
- **Painel Administrativo:** Moderação de vídeos e listagem de usuários/prestadores cadastrados.

---

## Estrutura de Views e Componentização

```text
resources/views/
├── components/
│   ├── layouts/
│   │   └── main.edge        # Layout base compartilhado com slots (Tailwind + scripts)
│   └── video_card.edge      # Card reutilizável de vídeo (Feed e Perfil)
├── partials/
│   ├── navbar.edge          # Barra de navegação única com menu dropdown administrativo
│   └── messages_dock.edge   # Chat flutuante interativo estilo Messenger
└── pages/                   # Telas organizadas por domínio (admin, auth, messages, profile, users, videos)
```

---

## Instalação do Desenvolvimento

1. **Criar o arquivo de ambiente `.env`**

```bash
cp .env.example .env
```

2. **Instalar as dependências**

```bash
npm install
```

3. **Gerar a chave da aplicação**

```bash
node ace generate:key
```

4. **Executar as migrações do banco SQLite**

```bash
node ace migration:run
```

---

## Execução

```bash
npm run dev
```

A aplicação ficará disponível em `http://localhost:3333`.

---

## Rotas Principais

### Acesso Público e Sessão
- **`/`** — Tela de login (redireciona usuários autenticados para o feed).
- **`/cadastro`** — Cadastro de novos usuários (Cliente ou Prestador de Serviços).
- **`/logout`** — Encerramento da sessão atual (`POST`).

### Plataforma (Usuários Autenticados)
- **`/videos`** — Feed principal e busca de vídeos.
- **`/videos/:id`** — Visualização detalhada do vídeo, informações do prestador e envio de proposta.
- **`/videos/:id/delete`** — Remoção de vídeo pelo proprietário ou administrador (`POST`).
- **`/perfil`** — Visualização do próprio perfil e vídeos publicados.
- **`/perfil/:username`** — Vitrine pública do prestador de serviços.
- **`/perfil/editar`** — Edição de avatar, nome, especialidade e biografia.
- **`/mensagens`** — Caixa de entrada e histórico de propostas enviadas e recebidas.
- **`/mensagens/dock`** e **`/mensagens/ler`** — Endpoints JSON utilizados pelo chat flutuante.

### Área do Prestador (`ProviderMiddleware`)
- **`/videos/enviar`** — Formulário e upload de novos vídeos verticais.

### Painel Administrativo (`AdminMiddleware`)
- **`/admin/videos`** — Gestão e moderação de vídeos publicados.
- **`/admin/users`** — Listagem dos usuários e prestadores cadastrados.