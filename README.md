# Aerojet System ✈

[![Live demo](https://img.shields.io/badge/Live%20demo-Vercel-087e8b?logo=vercel)](https://aerojet-system.vercel.app) [![CI](https://github.com/Marceloux/aerojet-system/actions/workflows/ci.yml/badge.svg)](https://github.com/Marceloux/aerojet-system/actions/workflows/ci.yml)

**[Acessar demonstração online](https://aerojet-system.vercel.app)** — interface com dados simulados, somente leitura, sem login ou conexão ao banco de dados. Para experimentar operações de escrita, execute o sistema localmente.

**Sistema demonstrativo de gestão de companhia aérea**, reconstruído a partir do projeto pessoal iniciado em abril de 2025. Centraliza planejamento de voos, frota, pilotos, aeroportos, reservas e usuários.

> Projeto de portfólio. Não utilizar para despacho, navegação aérea, pagamentos ou operações reais.

## Executar a demonstração (sem instalar dependências)

Requisito: Node.js 22.13 ou superior.

```bash
npm start
```

Abra http://localhost:3000. O terminal informa o e-mail e uma senha temporária gerada para a sessão. Dados simulados ficam em memória e são reiniciados ao encerrar. O servidor escuta apenas no loopback.

```bash
npm test
```

## Stack e arquitetura

- Next.js, React, Material UI e TypeScript: frontend em `frontend/app`.
- Express e MongoDB/Mongoose: adaptador de API persistente em `backend/src/index.ts`.
- TypeScript compartilhado: entidades em `shared/types.ts`.
- Modo demonstração: Node.js HTTP nativo e interface web responsiva em `frontend/demo`, usando o mesmo serviço e regras de negócio.
- Docker Compose para banco local; GitHub Actions para testes e build.

## Executar a stack completa

```bash
npm install
cp .env.example .env
# Edite .env e defina ADMIN_PASSWORD com pelo menos 12 caracteres.
docker compose up -d
npm run api
```

Em outro terminal, execute `npm run web` e acesse http://localhost:3000. Para PowerShell use `Copy-Item .env.example .env` em vez de `cp`. A aplicação Next encaminha `/api` ao Express local na porta 5000. O build é `npm run build:web`. O MongoDB do Compose é apenas para desenvolvimento local; não exponha a porta ou utilize essa configuração em produção. Use HTTPS, autenticação no banco, gerenciamento seguro de segredos e sessões persistentes em qualquer evolução para produção. `COOKIE_SECURE=true` é destinado a HTTPS.

## Funcionalidades

| Módulo | Implementação |
|---|---|
| Autenticação | Login, logout, sessão, cadastro pelo administrador, perfis admin/flight_manager/sales |
| Voos | CRUD, status, verificação de agenda, habilitação de piloto, disponibilidade de aeronave e horários |
| Frota, aeroportos, pilotos | Consulta na interface; cadastro, edição e exclusão protegidos via API |
| Passagens | Reserva simulada com controle de assentos e cancelamento vinculado ao voo |
| Dashboard | Indicadores e quadro de voos |

As regras de domínio são simplificadas e não correspondem a certificação ou regulamentação operacional de aviação. O sistema evita excluir registros com histórico e não permite vender assentos duplicados.

## API REST

Autenticação por cookie de sessão. Todas as rotas de domínio exigem login. O cadastro de usuários e alterações em catálogos são exclusivos do administrador.

| Método | Rota |
|---|---|
| GET | `/api/health` |
| POST | `/api/auth/login`, `/api/auth/logout`, `/api/auth/register` |
| GET | `/api/auth/me`, `/api/dashboard`, `/api/users` |
| GET / POST | `/api/flights`, `/api/aircraft`, `/api/airports`, `/api/pilots` |
| GET / PUT / DELETE | `/api/flights/:id`, `/api/aircraft/:id`, `/api/airports/:id`, `/api/pilots/:id` |
| PATCH | `/api/flights/:id/status` |
| GET / POST | `/api/tickets` |

## Histórico e estado atual

Veja [o registro de recuperação](docs/recovery.md) para distinguir evidências de 2025 e a reconstrução. Os testes automatizados do domínio e serviço foram executados na reconstrução; o build Next.js e a integração MongoDB ainda precisam ser validados com dependências instaladas. A publicação deste código não representa homologação para uso real.

### Interface operacional (redesign)

O painel foi atualizado com identidade Aerojet em azul-grafite, indicadores compactos, navegação com ícones, mapa de aeroportos e rotas planejadas, resumo da frota e pesquisa de voos. Os indicadores e a ocupação são calculados dos registros existentes, sem métricas fictícias. A interface é responsiva e compartilhada entre o modo demo e o front-end Next.js. O mapa usa geometria Natural Earth (domínio público); não representa rastreamento ao vivo.
