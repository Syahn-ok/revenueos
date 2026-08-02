# RevenueOS — System Architecture

**Autonomous Account-Based Marketing Platform**
Status: Architecture Design (pre-implementation) · Owner: Architecture Team · Version: 0.1.0

---

## 0. Product Framing (why this architecture looks the way it does)

RevenueOS continuously and autonomously:

1. **Discovers & prioritizes** target accounts and buying committees (ICP scoring).
2. **Listens** for intent signals across CRM, web, ads, email, LinkedIn, review sites, funding/hiring events.
3. **Reasons** over a knowledge graph of accounts ↔ contacts ↔ signals ↔ content ↔ outcomes.
4. **Acts** autonomously via a multi-agent system that researches accounts, drafts personalized content, sequences outreach across channels, and adapts based on engagement — with human-in-the-loop approval gates.
5. **Learns** by feeding outcomes (replies, meetings, pipeline, revenue) back into scoring models and agent policies.

Every architectural decision below is driven by three constraints: **multi-tenant SaaS at millions-of-users scale**, **autonomous agents that must be auditable and interruptible**, and **low-latency human-facing UI despite long-running AI workflows**.

---

## 1. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | **Next.js 14 (App Router) + React 18 + TypeScript** | RSC for data-heavy dashboards, streaming SSR for AI output, single deploy target (Vercel) |
| UI System | Tailwind CSS + shadcn/ui + Radix primitives | Accessible primitives, fast iteration, no CSS-in-JS runtime cost |
| Client State | Zustand (local/UI state) + TanStack Query (server cache) | Clear separation: ephemeral UI vs. server-derived state |
| Realtime | Supabase Realtime (Postgres CDC) + WebSockets | Agent progress, live signal feed, collaborative editing |
| API Gateway | **Node.js (Fastify) + tRPC** for internal typed calls, **REST (OpenAPI)** for public/partner API | tRPC end-to-end type safety internally; REST for stability/versioning externally |
| AI Orchestration Service | **Python (FastAPI) + LangGraph** | Best-in-class agent/graph orchestration + ML ecosystem |
| Agent Runtime | LangGraph (stateful graphs) on top of **Temporal.io** (durable execution) | Long-running, resumable, retryable multi-step agent workflows survive process crashes |
| Primary DB | **Supabase (Postgres 15)** | Auth + DB + Storage + Realtime + Edge Functions in one platform, Postgres extensibility |
| Vector Store | **pgvector (Supabase, tenant-scoped)** for MVP → **Pinecone/Qdrant** (dedicated cluster) at scale | Start co-located with relational data; graduate to dedicated ANN index when QPS/recall demands it |
| Knowledge Graph | **Apache AGE** (Postgres graph extension) for MVP → **Neo4j AuraDB** at scale | openCypher on Postgres avoids a second DB early; Neo4j when traversal depth/perf requires it |
| Cache / Queue | **Redis (Upstash or ElastiCache)** — cache, rate limiting, pub/sub, BullMQ queues | Single component serving multiple needs, low ops overhead |
| Background Jobs | **BullMQ** (Node, short-lived jobs) + **Temporal** (long-lived agent workflows) | Right tool per job duration/durability need |
| Search | **Postgres FTS** (MVP) → **Elasticsearch/OpenSearch** (scale) | Avoid a 3rd datastore until needed |
| LLM Providers | **Anthropic Claude** (primary reasoning/agents), pluggable via abstraction (OpenAI, local models) | Provider-agnostic adapter layer, never hard-coded |
| Auth | Supabase Auth (GoTrue) — OAuth, SAML/SSO (enterprise), MFA | Enterprise SSO is a hard requirement for ABM buyers |
| Infra / IaC | Terraform + Docker + Kubernetes (EKS) | Reproducible, multi-cloud-portable |
| CI/CD | GitHub Actions → Argo CD (GitOps) | Auditable deploys, progressive delivery |
| Observability | OpenTelemetry → Grafana/Tempo/Loki + Sentry + Datadog (APM) | Unified traces/logs/metrics across polyglot services |
| CDN/Edge | Cloudflare (WAF, DDoS, edge caching) | Security + performance at the perimeter |

**Monorepo tool:** Turborepo + pnpm workspaces (JS/TS side); Python services live in their own `uv`-managed packages, orchestrated together via Docker Compose locally and Helm charts in prod.

---

## 2. High-Level System Diagram

```mermaid
flowchart TB
    subgraph Client
        WebApp[Next.js Web App]
        PublicAPI[Partner / Public API Consumers]
    end

    subgraph Edge
        CF[Cloudflare WAF + CDN]
    end

    subgraph Gateway["API Gateway Layer"]
        REST[REST Gateway - Fastify]
        TRPC[tRPC Internal API]
        GQL[GraphQL BFF - optional aggregation]
    end

    subgraph Core["Core Backend Services (Node/TS)"]
        AccountSvc[Account & Contact Service]
        CampaignSvc[Campaign & Sequence Service]
        SignalSvc[Signal Ingestion Service]
        BillingSvc[Billing & Entitlements Service]
        IntegrationSvc[Integration Hub - CRM/Ads/Email]
    end

    subgraph AI["AI Orchestration Layer (Python)"]
        Orchestrator[Orchestrator Agent]
        ResearchAgent[Research Agent]
        ScoringAgent[Scoring Agent]
        ContentAgent[Content Generation Agent]
        OutreachAgent[Outreach Sequencing Agent]
        ComplianceAgent[Compliance/Guardrail Agent]
        Temporal[(Temporal Durable Workflows)]
    end

    subgraph Data["Data Layer"]
        PG[(Supabase Postgres\n+ pgvector + AGE)]
        Redis[(Redis: cache/queue/pubsub)]
        VectorDB[(Pinecone/Qdrant - scale-out)]
        Neo4j[(Neo4j - scale-out KG)]
        ObjStore[(Supabase Storage / S3)]
    end

    subgraph External["External Systems"]
        CRM[Salesforce/HubSpot]
        Ads[LinkedIn/Google Ads]
        Email[Gmail/Outlook APIs]
        Intent[Intent Data Providers: 6sense/Clearbit/Bombora]
        LLMs[Claude / OpenAI / local models]
    end

    WebApp --> CF --> REST
    WebApp -.tRPC.-> TRPC
    PublicAPI --> CF --> REST

    REST --> Core
    TRPC --> Core
    Core --> PG
    Core --> Redis
    Core --> ObjStore

    Core -- enqueue agent job --> Orchestrator
    Orchestrator --> Temporal
    Orchestrator --> ResearchAgent & ScoringAgent & ContentAgent & OutreachAgent
    ContentAgent --> ComplianceAgent
    ResearchAgent --> VectorDB
    ResearchAgent --> Neo4j
    Orchestrator --> PG
    Orchestrator --> Redis
    AI --> LLMs

    IntegrationSvc <--> CRM & Ads & Email
    SignalSvc <--> Intent
    SignalSvc --> PG
    SignalSvc --> Orchestrator
```

---

## 3. Monorepo Folder Structure

```
revenueos/
├── apps/
│   ├── web/                          # Next.js 14 app (App Router)
│   │   ├── app/
│   │   │   ├── (marketing)/          # Public marketing site
│   │   │   ├── (auth)/               # Login, SSO, MFA flows
│   │   │   ├── (dashboard)/
│   │   │   │   ├── accounts/
│   │   │   │   ├── campaigns/
│   │   │   │   ├── signals/
│   │   │   │   ├── agents/           # Agent activity/console
│   │   │   │   ├── knowledge-graph/  # Graph explorer UI
│   │   │   │   └── settings/
│   │   │   ├── api/                  # Next.js route handlers (BFF-thin, proxy to gateway)
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   │   ├── ui/                   # shadcn/ui primitives
│   │   │   ├── agents/               # Agent status, timeline, approval UI
│   │   │   ├── graph/                # KG visualization (react-force-graph)
│   │   │   └── shared/
│   │   ├── lib/
│   │   │   ├── trpc/
│   │   │   ├── supabase/
│   │   │   └── stores/               # Zustand stores
│   │   ├── hooks/
│   │   └── middleware.ts             # Auth/tenant resolution
│   │
│   └── partner-portal/               # Separate app for partner/public API consumers (optional, later)
│
├── services/
│   ├── gateway/                      # Fastify REST + tRPC gateway (Node/TS)
│   │   ├── src/
│   │   │   ├── routes/
│   │   │   ├── trpc/routers/
│   │   │   ├── middleware/           # authN, authZ, rate-limit, tenant scoping
│   │   │   └── plugins/
│   │   └── openapi.yaml
│   │
│   ├── account-service/              # Accounts, contacts, ICP, buying committees
│   ├── campaign-service/             # Campaigns, sequences, channel scheduling
│   ├── signal-service/               # Intent signal ingestion + normalization
│   ├── integration-hub/              # CRM/Ads/Email connectors (adapter pattern)
│   ├── billing-service/              # Stripe, entitlements, usage metering
│   ├── notification-service/         # Email/Slack/in-app notifications
│   │
│   └── ai-orchestrator/              # Python — the agent brain
│       ├── src/
│       │   ├── agents/
│       │   │   ├── orchestrator.py
│       │   │   ├── research_agent.py
│       │   │   ├── scoring_agent.py
│       │   │   ├── content_agent.py
│       │   │   ├── outreach_agent.py
│       │   │   └── compliance_agent.py
│       │   ├── graphs/               # LangGraph state graph definitions
│       │   ├── tools/                # Tool implementations (search, CRM write, send email)
│       │   ├── memory/               # Short-term (Redis) + long-term (pgvector) memory
│       │   ├── protocols/            # Agent Communication Protocol (ACP) schemas
│       │   ├── workflows/            # Temporal workflow + activity definitions
│       │   ├── llm/                  # Provider-agnostic LLM adapter layer
│       │   └── guardrails/           # PII redaction, prompt-injection defense, policy checks
│       └── pyproject.toml
│
├── packages/                         # Shared TS packages
│   ├── db-types/                     # Generated Supabase types
│   ├── schemas/                      # Zod schemas shared FE/BE
│   ├── ui-kit/                       # Shared design system
│   ├── config/                       # eslint/tsconfig/tailwind shared config
│   └── event-contracts/              # Shared event/message type definitions (JSON Schema + TS + Pydantic gen)
│
├── infra/
│   ├── terraform/
│   │   ├── modules/ (vpc, eks, rds-supabase-adjunct, redis, cdn)
│   │   └── envs/ (dev, staging, prod)
│   ├── k8s/
│   │   ├── base/
│   │   └── overlays/ (dev, staging, prod)
│   └── helm/
│
├── supabase/
│   ├── migrations/
│   ├── functions/                    # Edge Functions (Deno)
│   ├── seed.sql
│   └── config.toml
│
├── docs/
│   ├── ARCHITECTURE.md               # this file
│   ├── adr/                          # Architecture Decision Records
│   └── runbooks/
│
├── .github/workflows/
├── turbo.json
├── pnpm-workspace.yaml
└── docker-compose.yml                # local dev: postgres, redis, temporal, mock LLM
```

---

## 4. Frontend Architecture

- **Rendering strategy:** Server Components for data-heavy list/detail views (accounts, campaigns) to push data-fetch latency to the edge/server; Client Components only for interactive islands (graph explorer, agent console, forms).
- **Streaming AI output:** Agent-generated content (emails, research summaries) streamed token-by-token via Server-Sent Events / React Server Actions with `useOptimistic`, so users see agents "thinking" in real time.
- **Multi-tenancy in routing:** `middleware.ts` resolves tenant from subdomain (`{tenant}.revenueos.com`) or JWT claim, injects `tenant_id` into request context before any data fetch — no page can accidentally cross tenants.
- **Component boundaries:**
  - `ui/` — pure presentational, no data fetching, fully storybook-able.
  - `agents/` — subscribes to Supabase Realtime channel `agent_runs:{tenant_id}` for live status.
  - `graph/` — WebGL force-directed graph (react-force-graph-3d) reading from a `/graph/subgraph` endpoint (bounded traversal, never full-graph fetch).
- **Design system:** Tailwind tokens generated from a single `design-tokens.json`, consumed by both web app and marketing site for visual consistency.
- **Accessibility & i18n:** Radix primitives (a11y by default), `next-intl` for localization from day one (enterprise buyers include non-US-English orgs).

---

## 5. Backend Architecture

Polyglot **service-oriented architecture** (not a single monolith, not over-fragmented microservices): Node/TS services own transactional business logic and integrations; one Python service owns all AI reasoning. Services communicate via:

1. **Synchronous:** internal gRPC or tRPC-over-HTTP for request/response needs (e.g., gateway → account-service).
2. **Asynchronous:** Redis Streams / a lightweight event bus for domain events (`account.created`, `signal.received`, `campaign.step.due`) that multiple services subscribe to.

```
Gateway (Fastify)
 ├─ authN/authZ middleware (JWT verify, tenant scoping, RBAC)
 ├─ rate limiter (Redis token bucket, per-tenant + per-API-key)
 ├─ request validation (Zod, generated from shared schemas)
 └─ routes → internal service calls (tRPC client) or event publish
```

- **Service boundaries follow domain-driven design**: each service owns its schema (Postgres schema-per-service, e.g. `accounts.*`, `campaigns.*`), never reaches into another service's tables directly — cross-service reads go through the owning service's API or a materialized read model.
- **Idempotency:** every mutating endpoint accepts an `Idempotency-Key` header, stored in Redis with a 24h TTL, required for anything that triggers external side effects (send email, post to LinkedIn).
- **Outbox pattern:** services write domain events to an `outbox` table in the same transaction as their state change, and a relay process publishes to Redis Streams — guarantees no lost events on crash.

---

## 6. AI Orchestration

The **Orchestrator Agent** is a LangGraph state machine, not a single prompt. It owns a durable **Account Workflow** per target account, implemented as a **Temporal Workflow** so it survives restarts, supports human-approval pauses, and gives full replayable history.

```mermaid
stateDiagram-v2
    [*] --> Discover
    Discover --> Research: account added to ICP tier
    Research --> Score
    Score --> PlanCampaign: score > threshold
    Score --> [*]: below threshold (parked)
    PlanCampaign --> DraftContent
    DraftContent --> ComplianceCheck
    ComplianceCheck --> HumanApproval: flagged or first-touch
    ComplianceCheck --> Sequence: auto-approved (policy allows)
    HumanApproval --> Sequence: approved
    HumanApproval --> DraftContent: rejected w/ feedback
    Sequence --> Monitor
    Monitor --> AdaptPlan: engagement signal received
    AdaptPlan --> DraftContent
    Monitor --> [*]: meeting booked / opted out / sequence complete
```

**Agent roster:**

| Agent | Responsibility | Tools |
|---|---|---|
| Orchestrator | Owns workflow state, delegates, enforces policy | none (pure control) |
| Research Agent | Builds account dossier: firmographics, tech stack, news, hiring signals | Web search, Clearbit/6sense API, vector search over past interactions |
| Scoring Agent | ICP fit score, buying-stage inference, propensity model | Feature store, ML model endpoint |
| Content Agent | Drafts emails/LinkedIn messages/ad copy personalized to persona + signal | LLM, brand voice retrieval (RAG), knowledge graph lookup |
| Outreach Agent | Sequences multi-channel touches, respects cadence/frequency caps | CRM write, email send, LinkedIn API, calendar |
| Compliance Agent | PII/GDPR/CAN-SPAM checks, brand safety, prompt-injection screen on retrieved content | Policy rule engine, LLM-as-judge |

**Why LangGraph + Temporal together:** LangGraph expresses the *reasoning graph* (what an agent decides next); Temporal provides the *execution durability* (retries with backoff, exactly-once activity execution, human-in-the-loop signal/wait, workflow versioning for safe deploys). Each LangGraph node that has a side effect (send email, write CRM) is wrapped as a Temporal **Activity**; pure-reasoning nodes run inline.

**Guardrails:** every LLM call passes through a middleware that (1) redacts PII before logging, (2) checks output against a policy engine (banned claims, competitor mentions, regulatory copy requirements per region), (3) attaches a confidence/uncertainty flag that routes low-confidence outputs to human approval.

---

## 7. Agent Communication Protocol (ACP)

Agents never call each other's Python functions directly — they communicate through a versioned, typed message contract (mirrors microservice discipline, prevents tight coupling as agent count grows):

```jsonc
{
  "message_id": "uuid",
  "correlation_id": "uuid",        // ties a message chain to one workflow run
  "tenant_id": "uuid",
  "sender": "research_agent",
  "recipient": "orchestrator",
  "type": "RESULT | REQUEST | EVENT | ERROR",
  "intent": "account.dossier.ready",
  "payload": { "...": "typed per intent, validated by JSON Schema" },
  "context_refs": {                 // pointers, not inline blobs — keeps messages small
    "memory_id": "uuid",
    "kg_node_ids": ["..."],
    "vector_doc_ids": ["..."]
  },
  "trace_id": "otel-trace-id",
  "created_at": "ISO8601"
}
```

- Transport: Redis Streams (`stream:agent.{tenant_id}`) for low-latency internal chatter; Temporal Signals for anything that must durably wake a paused workflow (e.g., "human approved").
- Schemas live in `packages/event-contracts` as JSON Schema, codegen'd into both TypeScript (Zod) and Python (Pydantic) — one source of truth, no drift between the Node and Python sides.
- **Backpressure:** consumer groups with per-tenant max-in-flight limits so one noisy tenant's agent load can't starve others (fairness at the queue layer, not just the DB layer).

---

## 8. Database Schema (Supabase / Postgres)

Multi-tenant via **`tenant_id` on every table + Row-Level Security**, not schema-per-tenant (schema-per-tenant doesn't scale past a few thousand tenants operationally). Logical grouping via Postgres schemas per domain.

```sql
-- ===== core / tenancy =====
create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  plan text not null default 'trial',        -- trial | growth | enterprise
  sso_config jsonb,                           -- SAML metadata, domain claims
  created_at timestamptz not null default now()
);

create table users (
  id uuid primary key references auth.users(id),
  organization_id uuid not null references organizations(id),
  role text not null default 'member',        -- owner | admin | member | viewer
  created_at timestamptz not null default now()
);

-- ===== accounts domain =====
create table accounts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  name text not null,
  domain text,
  industry text,
  employee_count int,
  icp_score numeric(5,2),
  buying_stage text,                          -- unaware|aware|evaluating|decision|customer
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on accounts (tenant_id, icp_score desc);

create table contacts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  account_id uuid not null references accounts(id),
  full_name text not null,
  email text,
  title text,
  persona text,                                -- economic_buyer|champion|influencer|blocker
  linkedin_url text,
  created_at timestamptz not null default now()
);

create table buying_committees (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  account_id uuid not null references accounts(id),
  contact_id uuid not null references contacts(id),
  role_weight numeric(3,2) not null default 1.0 -- influence weight in the decision
);

-- ===== signals domain =====
create table signals (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  account_id uuid references accounts(id),
  contact_id uuid references contacts(id),
  source text not null,                        -- 6sense|clearbit|website|email_open|crm
  signal_type text not null,                    -- intent_surge|job_change|funding|page_visit
  strength numeric(4,2),
  raw_payload jsonb not null,
  occurred_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index on signals (tenant_id, account_id, occurred_at desc);

-- ===== campaigns domain =====
create table campaigns (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  name text not null,
  goal text,
  status text not null default 'draft',        -- draft|active|paused|completed
  created_by uuid references users(id),
  created_at timestamptz not null default now()
);

create table sequences (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  campaign_id uuid not null references campaigns(id),
  account_id uuid not null references accounts(id),
  status text not null default 'planned',
  current_step int not null default 0
);

create table sequence_steps (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  sequence_id uuid not null references sequences(id),
  step_order int not null,
  channel text not null,                        -- email|linkedin|ad|call_task
  content_asset_id uuid references content_assets(id),
  scheduled_at timestamptz,
  sent_at timestamptz,
  status text not null default 'pending'        -- pending|sent|skipped|failed
);

create table content_assets (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  type text not null,                           -- email|linkedin_msg|ad_copy
  generated_by text not null default 'content_agent',
  body text not null,
  approved_by uuid references users(id),
  approval_status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- ===== AI / agent domain =====
create table agent_runs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  account_id uuid references accounts(id),
  workflow_id text not null,                    -- Temporal workflow ID
  status text not null default 'running',       -- running|paused|completed|failed
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create table agent_messages (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  agent_run_id uuid not null references agent_runs(id),
  sender text not null,
  recipient text not null,
  intent text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

-- ===== embeddings (pgvector) =====
create extension if not exists vector;
create table embeddings (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  source_type text not null,                    -- account_dossier|content_asset|signal|email_thread
  source_id uuid not null,
  embedding vector(1536) not null,
  chunk_text text not null,
  created_at timestamptz not null default now()
);
create index on embeddings using hnsw (embedding vector_cosine_ops);

-- ===== audit / compliance =====
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  actor text not null,                          -- user id or 'agent:content_agent'
  action text not null,
  resource text not null,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);

-- ===== outbox (transactional event relay) =====
create table outbox (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references organizations(id),
  event_type text not null,
  payload jsonb not null,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
```

**Row-Level Security (applied to every tenant-scoped table):**

```sql
alter table accounts enable row level security;
create policy tenant_isolation on accounts
  using (tenant_id = (auth.jwt() ->> 'organization_id')::uuid);
```

Every table above gets the same policy pattern generated via a migration helper — no table ships without RLS enabled; CI fails the migration if a new tenant-scoped table lacks a policy.

---

## 9. Authentication & Authorization

- **AuthN:** Supabase Auth (GoTrue) — email/password + OAuth (Google/Microsoft) for SMB tier; **SAML 2.0 SSO + SCIM provisioning** for enterprise tier (non-negotiable for ABM buyers, who are enterprise marketing orgs).
- **Session:** short-lived JWT (15 min) + refresh token rotation; `organization_id` and `role` embedded as custom JWT claims via a Postgres function hook so RLS can read them directly (`auth.jwt() ->> 'organization_id'`) with zero extra DB round-trip.
- **AuthZ:** RBAC (`owner/admin/member/viewer`) at the org level, plus **resource-level ABAC** for sensitive actions (e.g., only `admin`+ can approve outbound content above a spend/reach threshold) enforced in the gateway middleware and re-checked in each service (defense in depth — never trust the gateway alone).
- **API keys** (for partner/public API and integrations) are scoped tokens with per-key rate limits and granular scopes (`accounts:read`, `campaigns:write`), stored hashed (never plaintext) in Postgres.
- **Service-to-service auth:** mTLS within the cluster + short-lived SPIFFE/SPIFFE-like workload identities; no static shared secrets between services.
- **Agent identity:** every agent action is attributed to a synthetic identity (`agent:content_agent:{tenant_id}`) that itself carries scoped permissions — an agent can never perform an action a human on that tenant couldn't authorize.

---

## 10. Knowledge Graph Architecture

**Purpose:** model the *relationships* ABM depends on — accounts, contacts, roles, signals, content, and outcomes — as a graph, because "who influences whom" and "what content worked for similar accounts" are graph-native questions that relational joins express poorly.

- **MVP:** Apache AGE extension on the same Supabase Postgres instance — openCypher queries co-located with transactional data, no cross-database consistency problem, good enough to \~10M edges.
- **Scale-out trigger:** when traversal queries (e.g., "find all accounts within 2 hops of a champion who changed jobs") start exceeding \~200ms p95, migrate graph workload to **Neo4j AuraDB**, keeping Postgres as system-of-record and syncing via CDC (Debezium → Neo4j connector).

**Node types:** `Account`, `Contact`, `Signal`, `ContentAsset`, `Campaign`, `Outcome` (meeting booked, deal won).
**Edge types:** `EMPLOYED_BY`, `INFLUENCES` (weighted), `TRIGGERED_BY` (signal→account), `RECEIVED` (contact→content), `RESULTED_IN` (sequence→outcome), `SIMILAR_TO` (account→account, derived from embedding clustering).

```cypher
// Example: find champions who moved companies in the last 90 days, at accounts we're targeting
MATCH (c:Contact)-[:EMPLOYED_BY]->(a:Account)
WHERE c.persona = 'champion' AND c.job_change_date > date() - duration('P90D')
MATCH (c)-[:PREVIOUSLY_EMPLOYED_BY]->(prev:Account)
WHERE prev.icp_score > 70
RETURN a, c, prev
```

This powers the **Research Agent**'s "warm path" discovery (a champion who loved you at Company A is now at Company B) — a distinctly ABM-specific use case that justifies the graph over pure relational modeling.

---

## 11. Vector Database Strategy

Two-tier, tenant-isolated:

- **Tier 1 (MVP, <50M vectors total):** `pgvector` with HNSW index, `tenant_id` as a filter column, co-located with relational data → simplest ops, transactional consistency with the source row, one fewer system to run.
- **Tier 2 (scale trigger: >50M vectors or p95 query latency >150ms):** migrate hot tenants to a dedicated ANN store (**Pinecone** for managed simplicity or **Qdrant** self-hosted for cost control at scale), namespaced per tenant, with Postgres retaining the canonical text + metadata and the vector store holding only `(id, embedding, tenant_id)`.
- **Embedding pipeline:** all embeddable content (account dossiers, email threads, content assets) passes through a single `EmbeddingService` (not scattered across agents) — one place to swap embedding models, one place to enforce chunking strategy (semantic chunking, \~512 tokens, 15% overlap), one place to version embeddings (`embedding_model_version` column) so re-embedding on model upgrade is a tracked migration, not silent drift.
- **Retrieval:** hybrid search (BM25/FTS + vector cosine, reciprocal rank fusion) for RAG into the Content Agent — pure vector search under-performs on exact entity names (company/person names), which matter a lot in ABM content.

---

## 12. Supabase Structure

```
Supabase Project (per environment: dev / staging / prod)
├── Auth
│   ├── Providers: email, Google, Microsoft, SAML (enterprise orgs)
│   ├── Custom claims hook: injects organization_id + role into JWT
│   └── MFA: TOTP required for admin/owner roles
├── Database (Postgres 15)
│   ├── schema: public          (organizations, users)
│   ├── schema: accounts        (accounts, contacts, buying_committees)
│   ├── schema: signals         (signals)
│   ├── schema: campaigns       (campaigns, sequences, sequence_steps, content_assets)
│   ├── schema: ai              (agent_runs, agent_messages, embeddings)
│   ├── schema: audit           (audit_logs, outbox)
│   └── extensions: pgvector, age, pg_cron, pg_stat_statements
├── Storage
│   ├── bucket: content-assets/{tenant_id}/...      (private, signed URLs)
│   ├── bucket: exports/{tenant_id}/...              (private, signed URLs, 7-day TTL)
│   └── bucket: brand-assets/{tenant_id}/...         (private, tenant-scoped)
├── Realtime
│   ├── channel: agent_runs:{tenant_id}               (agent progress → dashboard)
│   ├── channel: signals:{tenant_id}                  (live signal feed)
│   └── channel: presence:{tenant_id}                 (who's viewing what, for collab)
├── Edge Functions (Deno, low-latency glue only — NOT business logic)
│   ├── webhook-crm-sync            (inbound CRM webhooks → normalize → outbox)
│   ├── webhook-email-events        (open/click/reply tracking pixels & links)
│   ├── jwt-claims-hook             (custom access token hook)
│   └── stripe-webhook               (billing events)
└── pg_cron jobs
    ├── refresh_icp_scores           (nightly)
    ├── purge_expired_export_links   (hourly)
    └── outbox_dead_letter_sweep     (every 5 min)
```

Supabase is the **system of record**; the AI orchestrator and other services never write directly to Postgres from arbitrary code paths — all writes go through the owning service's repository layer so RLS + audit logging is never accidentally bypassed.

---

## 13. Background Jobs

Two distinct job systems, chosen deliberately by workload shape:

| System | Used for | Characteristics |
|---|---|---|
| **BullMQ** (Redis-backed) | Short, stateless, high-throughput jobs: send single email, refresh a signal score, generate a thumbnail, sync one CRM record | Sub-second to low-minute jobs, fire-and-forget or simple retry, cheap to run millions/day |
| **Temporal** | Long-running, stateful, multi-step agent workflows: full account research→content→outreach lifecycle | Hours-to-weeks duration, must survive deploys/crashes, needs human-approval pauses, needs full replay/audit history |

`pg_cron` handles pure-SQL scheduled maintenance (score refresh, cleanup) that doesn't need application code.

**Queue topology (BullMQ):**
```
queue: email.send          (priority: high, concurrency: 500)
queue: signal.ingest       (priority: high, concurrency: 1000)
queue: crm.sync            (priority: normal, concurrency: 200, rate-limited per integration)
queue: export.generate     (priority: low, concurrency: 20)
queue: dead-letter          (failed jobs after 3 retries → alert on-call)
```

---

## 14. API Routes

**Internal (tRPC, typed, used by the Next.js app):** organized as routers mirroring services — `accounts.*`, `campaigns.*`, `signals.*`, `agents.*`.

**Public/Partner REST API (OpenAPI-documented, versioned `/v1/`):**

```
POST   /v1/accounts                      Create/import an account
GET    /v1/accounts/:id                  Get account + score + stage
GET    /v1/accounts/:id/signals          List signals for an account
POST   /v1/campaigns                     Create a campaign
POST   /v1/campaigns/:id/activate        Activate (kicks off agent workflows)
GET    /v1/campaigns/:id/sequences       List sequences + status
POST   /v1/agents/runs/:id/approve       Human approval gate for an agent run
POST   /v1/agents/runs/:id/reject        Reject with feedback (loops back to Content Agent)
GET    /v1/agents/runs/:id/timeline      Full audit trail of an agent run
POST   /v1/webhooks/crm                  Inbound CRM event (verified signature)
GET    /v1/knowledge-graph/subgraph      Bounded graph traversal (depth-limited, paginated)
POST   /v1/integrations/:provider/connect  OAuth connect flow for CRM/Ads/Email
```

All mutating routes: idempotency-key required, request/response validated against the shared Zod/OpenAPI schema, rate-limited per API key, and audit-logged.

---

## 15. State Management (Frontend)

- **Server state:** TanStack Query wrapping tRPC calls — cache keyed by `[tenant_id, resource, params]`, invalidated on mutation and on relevant Realtime events (so a Realtime push for `agent_runs` invalidates the matching query key instead of maintaining two parallel sources of truth).
- **Client/UI state:** Zustand, scoped per feature (`useGraphViewStore`, `useComposerStore`) — never a single global store; avoids the "one giant store" re-render problem at dashboard scale.
- **Form state:** React Hook Form + Zod resolver, schemas shared with backend validation (one schema, no drift).
- **URL as state:** filters/sort/pagination for account & campaign lists live in the URL (searchParams), not in client state — shareable links, back-button correctness, RSC-friendly.
- **Agent live state:** a thin `useAgentRun(runId)` hook subscribes to the Realtime channel and exposes a state machine mirroring the backend LangGraph node names — the UI never invents its own notion of agent status.

---

## 16. Caching Strategy

Layered caching, each layer solving a different latency problem:

1. **CDN edge cache (Cloudflare):** static assets, marketing pages, public API GET responses with short TTL + `stale-while-revalidate`.
2. **Redis application cache:** hot read paths — `account:{id}:summary`, `icp_score:{account_id}`, computed dashboard aggregates. Write-through on mutation via the outbox consumer (cache invalidation driven by domain events, not ad-hoc `del` calls scattered through code).
3. **TanStack Query client cache:** avoids redundant network calls within a session; `staleTime` tuned per resource (signals: 30s, account metadata: 5min, org settings: 1hr).
4. **LLM response cache:** semantic cache (embed the prompt, check Redis/pgvector for a near-duplicate prompt+context within similarity threshold) for expensive research/summarization calls — meaningfully cuts LLM spend on repeated "summarize this account" calls across a session.
5. **Materialized views** (Postgres) for expensive cross-table aggregates (e.g., campaign performance rollups), refreshed via `pg_cron`, read by dashboards instead of computing live.

**Invalidation principle:** cache invalidation is always triggered by a domain event from the outbox, never by a timer alone guessing at freshness — timers are a fallback ceiling (max TTL), not the primary invalidation mechanism.

---

## 17. Deployment Architecture

```mermaid
flowchart LR
    Dev[Developer] -->|PR| GH[GitHub]
    GH --> CI[GitHub Actions: lint/test/build/security-scan]
    CI --> Registry[Container Registry]
    Registry --> ArgoCD[Argo CD - GitOps]
    ArgoCD --> Staging[EKS: staging]
    Staging --> Canary{Canary healthy?}
    Canary -->|yes| Prod[EKS: prod - progressive rollout]
    Canary -->|no| Rollback[Auto-rollback]
    Vercel[Vercel: Next.js web app] --> Prod
```

- **Web app:** deployed to Vercel (edge network, preview deploys per PR) — decoupled from backend release cadence.
- **Backend services + AI orchestrator:** containerized, deployed to **EKS** across multiple **availability zones**, GitOps-managed via **Argo CD** (declarative, auditable, easy rollback to any prior commit).
- **Progressive delivery:** canary releases (5% → 25% → 100% traffic) gated on error-rate/latency SLOs via Flagger; automatic rollback on SLO breach.
- **Multi-region posture:** starts single-region (us-east-1) with **multi-AZ** for HA; architecture keeps all services stateless (state in Postgres/Redis/S3) so **multi-region active-passive** (with Postgres read replicas + async failover) is a config change, not a rewrite, when enterprise contracts require data residency (EU tenants → separate EU region deployment, data never crosses regions).
- **Temporal:** run as a managed Temporal Cloud namespace per environment (avoids operating a distributed durable-execution system in-house at hackathon-to-early-scale stage; self-host later if cost dictates).
- **Secrets:** AWS Secrets Manager + External Secrets Operator syncing into K8s — no secrets in env files or Helm values.

---

## 18. Error Handling Strategy

- **Typed errors everywhere:** each service defines a small closed set of domain error types (`AccountNotFoundError`, `RateLimitExceededError`, `ComplianceViolationError`); the gateway maps these to consistent HTTP status + machine-readable `error.code` in every response body — never a bare 500 with a stack trace leaked to the client.
- **Agent failure semantics:** a failed Temporal Activity retries with exponential backoff (configurable per activity — e.g., "send email" retries differently than "call LLM"); after max retries, the workflow transitions to a `needs_attention` state surfaced in the Agent Console rather than silently dying — **no agent workflow fails invisibly**.
- **LLM-specific handling:** timeout + retry with jittered backoff; on repeated failure, fall back to a secondary provider (provider-agnostic adapter layer from §1) rather than surfacing an error to the end user when avoidable.
- **Partial failure in batch operations:** bulk imports/sequences use a per-item result model (`{succeeded: [...], failed: [{id, reason}]}`) — one bad row never fails an entire batch.
- **Circuit breakers:** on all external integrations (CRM, ad platforms, intent data providers) — an integration in a failing state trips a breaker, queues writes for later replay, and surfaces integration health on a status page rather than cascading failures into core workflows.
- **Client-side:** React error boundaries per route segment (a broken graph visualization doesn't take down the whole dashboard); all user-facing errors get a human-readable message plus a support-referenceable `trace_id`.

---

## 19. Security Architecture

- **Tenant isolation:** enforced at three layers — JWT claim → RLS policy → application-layer query scoping (defense in depth; any one layer failing shouldn't leak cross-tenant data).
- **Data encryption:** at rest (Postgres/Storage default encryption + KMS-managed keys), in transit (TLS 1.3 everywhere, mTLS service-to-service).
- **PII handling:** PII fields (contact emails, names) tagged in schema metadata; the guardrails middleware (§6) redacts PII before any prompt is logged or sent to a third-party LLM subprocessor where the contract doesn't cover it; region-aware routing so EU contact data isn't sent to non-EU-hosted model endpoints unless a DPA covers it.
- **Prompt injection defense:** all *retrieved* content (web pages, emails, CRM notes) fed into agent context is treated as untrusted data, wrapped in explicit delimiters, and passed through an instruction-detection classifier before being trusted as context — an attacker-controlled web page can't hijack the Research Agent into exfiltrating data or taking unintended actions.
- **Least privilege:** agent tool permissions are scoped per workflow step (Research Agent can read the web + internal KG; only the Outreach Agent, and only after compliance approval, can actually send an email or post to LinkedIn).
- **Supply chain:** dependency scanning (Dependabot/Snyk) + SBOM generation in CI; container images scanned pre-deploy; no `latest` tags in prod manifests.
- **Compliance posture:** architecture designed to support **SOC 2 Type II**, **GDPR**, and **CAN-SPAM/CASL** from day one (audit logging, data residency, right-to-erasure via cascading tenant-scoped deletes, consent tracking on `contacts`), since enterprise ABM buyers require these in procurement.
- **Pen-testing hooks:** rate limiting + WAF rules at Cloudflare, plus scheduled third-party penetration testing before enterprise GA.

---

## 20. Logging & Observability

- **Structured logging:** every service emits JSON logs with a mandatory field set (`tenant_id`, `trace_id`, `service`, `level`, `message`) — no unstructured `console.log`/`print` in production code paths (enforced by lint rule).
- **Distributed tracing:** OpenTelemetry SDK in every service (Node and Python), a single `trace_id` propagated from the initial HTTP request through the gateway → domain service → agent workflow → LLM call → back — so a slow "generate content" request can be traced end-to-end across the polyglot stack in Grafana Tempo.
- **Agent-specific observability:** every LangGraph node transition and every Temporal Activity execution is logged as a span with input/output token counts, latency, and cost — powering a **cost-per-account** and **cost-per-agent-run** dashboard (critical for unit-economics visibility on an AI product).
- **Metrics:** Prometheus-format metrics (via OTel) — golden signals (latency, traffic, errors, saturation) per service, plus product metrics (signals ingested/sec, sequences active, agent approval rate).
- **Alerting:** Alertmanager/Datadog monitors on SLO burn rate (not raw thresholds) paging on-call via PagerDuty; agent-specific alerts on stuck workflows (`needs_attention` state older than N hours) and on compliance-flag rate spikes.
- **Log/trace retention:** hot (14 days, fast query) → cold (S3/Glacier, 1yr+) for audit/compliance needs, tenant-partitioned so a GDPR erasure request can purge one tenant's logs without a full-table operation.

---

## 21. Scalability

- **Stateless services:** every Node/Python service is horizontally scalable behind the load balancer (HPA on CPU + custom metrics like queue depth); no in-memory session state anywhere.
- **Database scaling path:** Supabase Postgres → read replicas for dashboard/reporting queries (never read-your-own-write-sensitive paths) → connection pooling via PgBouncer/Supavisor (essential once agent concurrency multiplies connection count) → partitioning large tables (`signals`, `agent_messages`, `embeddings`) by `tenant_id` hash or by time range once single-table size passes \~100M rows.
- **Noisy-neighbor protection:** per-tenant rate limits and per-tenant queue concurrency caps (§7) ensure one enterprise tenant running thousands of concurrent agent workflows can't starve smaller tenants — critical since agent workloads are inherently bursty and expensive.
- **Agent fleet scaling:** Temporal workers scale independently of the API tier — agent workflow throughput is tuned by worker pool size, decoupled from web traffic scaling.
- **Vector/graph scale-out:** explicit, pre-planned migration triggers (§10, §11) rather than premature dedicated infra — avoids over-building for scale that may never arrive in a hackathon-to-Series-A trajectory, while ensuring the migration path is a known quantity, not a redesign.
- **Cost-aware scaling:** LLM calls are the dominant marginal cost at this scale — token budgets per workflow step, model routing (cheaper/faster model for classification-style steps, frontier model reserved for generation/reasoning steps), and the semantic cache (§16) are treated as scalability levers, not just cost levers, since unconstrained LLM spend growth is itself an availability risk (budget exhaustion, provider rate limits).
- **Multi-tenancy ceiling test:** architecture is validated against a target of **10,000 tenants / 5M end-user seats / 100M signals-per-day** as the design ceiling for this generation of the architecture, with each component's scale-out trigger documented above rather than assumed.

---

## 22. Build Phasing (hackathon → production)

This document specs the production-grade end state. Recommended build order for iterative delivery:

1. **Phase 0 (hackathon MVP):** Next.js app + Supabase (Postgres/Auth/Storage) + single Python orchestrator service with 2–3 agents (Research, Content) using pgvector, no Temporal yet (simple job queue), no Neo4j/AGE (plain SQL relationships), single region, manual approval on all agent output.
2. **Phase 1:** add Outreach + Scoring agents, BullMQ for background jobs, Redis caching, basic RLS multi-tenancy, OpenTelemetry basics.
3. **Phase 2:** introduce Temporal for durable workflows, Apache AGE for the knowledge graph, compliance agent + guardrails, enterprise SSO.
4. **Phase 3:** scale-out triggers fire as needed — dedicated vector DB, Neo4j, read replicas, multi-region, SOC 2 audit.

Next step: pick Phase 0 scope precisely and start scaffolding the monorepo + Supabase schema — say the word and we'll move to implementation.
