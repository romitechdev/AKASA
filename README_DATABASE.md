# AKASA Database Schema — PostgreSQL

> Relational database schema for AKASA Cloud Portal (Embedded Systems Course Project).
> Migrates mock data from `src/data/mockData.js` into a persistent PostgreSQL backend.

---

## Table of Contents

- [Overview](#overview)
- [Schema Design](#schema-design)
  - [Users](#users)
  - [VM Instances](#vm-instances)
  - [Requests](#requests)
  - [VPN Invitations](#vpn-invitations)
  - [Audit Logs](#audit-logs)
- [ER Diagram](#er-diagram)
- [Index Strategy](#index-strategy)
- [Seeded Data](#seeded-data)
- [Setup Instructions](#setup-instructions)

---

## Overview

The database persists all entities from the AKASA prototype. It replaces in-memory mock arrays (`mockUsers`, `mockVmInstances`, `mockRequests`) with a production-grade PostgreSQL schema.

**Key design decisions:**

- Relational model with foreign keys for data integrity
- Soft states via `status` and `approval_status` columns
- ISO 8601 timestamps for all date/time fields
- UUIDs for primary keys
- Triggers for auto-suspend and audit logging

---

## Schema Design

### Users

Represents platform users with role-based access control.

```sql
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(128) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    avatar          TEXT,                        -- URL or null (initials used if null)
    role            VARCHAR(8) NOT NULL DEFAULT 'USER', -- 'ADMIN' | 'USER'
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Constraints
ALTER TABLE users ADD CONSTRAINT chk_user_role CHECK (role IN ('ADMIN', 'USER'));
```

**Sample data:**

| id (UUID) | name | email | role | created_at |
|-----------|------|-------|------|------------|
| ... | Muhammad Istiqlal | muhammadistiqlal.22064@mhs.unesa.ac.id | ADMIN | 2025-01-15T08:00:00Z |
| ... | Azhar Dyaulhaq | azhar@mhs.unesa.ac.id | USER | 2025-02-20T10:30:00Z |
| ... | Yunus Dhanky | yunus@mhs.unesa.ac.id | USER | 2025-03-10T14:15:00Z |
| ... | Candra Bagus | candra@mhs.unesa.ac.id | USER | 2025-03-25T09:45:00Z |
| ... | Helmy Lukmanulhakim | helmy@mhs.unesa.ac.id | USER | 2025-04-05T11:00:00Z |

---

### VM Instances

Stores provisioned virtual machine resources.

```sql
CREATE TABLE vm_instances (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    os                  VARCHAR(64) NOT NULL,
    ip                  INET NOT NULL,
    spec                VARCHAR(8) NOT NULL,     -- 'SMALL' | 'MEDIUM' | 'LARGE'
    status              VARCHAR(16) NOT NULL,    -- 'RUNNING' | 'SUSPENDED'
    approval_status     VARCHAR(16) NOT NULL,    -- 'APPROVED' | 'PENDING' | 'DENIED'
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    request_ref         UUID REFERENCES requests(id) ON DELETE SET NULL,
    expires_at          TIMESTAMPTZ NOT NULL,
    ssh_username        VARCHAR(32) NOT NULL,
    ssh_password        TEXT NOT NULL,           -- hashed password
    finished            BOOLEAN NOT NULL DEFAULT FALSE,
    finished_at         TIMESTAMPTZ,
    auto_suspended      BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Constraints
ALTER TABLE vm_instances ADD CONSTRAINT chk_vm_spec CHECK (spec IN ('SMALL', 'MEDIUM', 'LARGE'));
ALTER TABLE vm_instances ADD CONSTRAINT chk_vm_status CHECK (status IN ('RUNNING', 'SUSPENDED'));
ALTER TABLE vm_instances ADD CONSTRAINT chk_vm_approval CHECK (approval_status IN ('APPROVED', 'PENDING', 'DENIED'));

-- Auto-update timestamp on change
CREATE FUNCTION update_updated_at() RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_vm_updated_at
    BEFORE UPDATE ON vm_instances
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

**Compute package specs:**

| Spec | CPU | RAM | Storage |
|------|-----|-----|---------|
| SMALL | 1 vCPU | 1 GB | 10 GB SSD |
| MEDIUM | 2 vCPU | 4 GB | 20 GB SSD |
| LARGE | 4 vCPU | 8 GB | 40 GB SSD |

---

### Requests

User-submitted requests for VPN or VM resources.

```sql
CREATE TABLE requests (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type            VARCHAR(4) NOT NULL,         -- 'VPN' | 'VM'
    status          VARCHAR(16) NOT NULL DEFAULT 'PENDING', -- 'PENDING' | 'APPROVED' | 'DENIED'
    reason          TEXT NOT NULL,
    admin_note      TEXT,
    reviewed_by     UUID REFERENCES users(id),
    reviewed_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Constraints
ALTER TABLE requests ADD CONSTRAINT chk_request_type CHECK (type IN ('VPN', 'VM'));
ALTER TABLE requests ADD CONSTRAINT chk_request_status CHECK (status IN ('PENDING', 'APPROVED', 'DENIED'));
```

---

### VPN Invitations

Generated invitation tokens when VPN requests are approved.

```sql
CREATE TABLE vpn_invitations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id      UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
    invite_token    VARCHAR(64) NOT NULL UNIQUE, -- e.g., 'nb-inv-d7h3j9k1l5p8n2'
    invite_link     TEXT NOT NULL,               -- full URL: https://vpn.syntesa.net/invite?token=<token>
    expires_at      TIMESTAMPTZ NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Token format: 'nb-inv-' prefix + 16 alphanumeric characters
```

---

### Audit Logs

Immutable system activity trail.

```sql
CREATE TABLE audit_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor           UUID NOT NULL REFERENCES users(id), -- 'SYSTEM' handled via a special placeholder user
    action_type     VARCHAR(32) NOT NULL, -- 'APPROVE_VM' | 'DENY_VM' | 'EXTEND_VM' | 'RESTART_VM' | 'AUTO_SUSPEND' | 'EMAIL_NOTIF'
    target_type     VARCHAR(16) NOT NULL, -- 'VM' | 'REQUEST' | 'USER' | 'VPN'
    target_id       UUID NOT NULL,
    details         JSONB,                 -- structured context for the action
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Constraint
ALTER TABLE audit_logs ADD CONSTRAINT chk_audit_action CHECK (action_type IN ('APPROVE_VM', 'DENY_VM', 'EXTEND_VM', 'RESTART_VM', 'AUTO_SUSPEND', 'EMAIL_NOTIF'));
ALTER TABLE audit_logs ADD CONSTRAINT chk_audit_target CHECK (target_type IN ('VM', 'REQUEST', 'USER', 'VPN'));
```

---

## ER Diagram

```
┌──────────┐       1    *      ┌──────────────┐       1    0..1     ┌───────────────────┐
│  users   │─────────────────>│ vm_instances │<───────────────────│  requests         │
│──────────│                    │──────────────│                    │───────────────────│
│ id (PK)  │                    │ id (PK)      │                    │ id (PK)           │
│ name     │                    │ os           │   1    *           │ user_id (FK)      │
│ email    │                    │ ip           │<─────────────────>│ type              │
│ role     │                    │ spec         │                  │ status            │
│ avatar   │                    │ status       │                  │ reason            │
│ created_ │                    │ approval_    │                  │ admin_note        │
│  at      │                    │ status       │                  │ reviewed_by (FK)  │
└──────────┘                    │ user_id (FK) │                  │ reviewed_at       │
              1    0..1        │ request_     │                  │ created_at        │
                                │ ref  (FK)    │                  └───────────────────┘
                                │ expires_at   │
┌───────────────────┐           │ ssh_username │
│ vpn_invitations   │           │ ssh_password │
│───────────────────│           │ finished     │
│ id (PK)           │           │ finished_at  │
│ request_id (FK)───│──────────>│ auto_        │
│ invite_token      │  1   *    │  suspended   │
│ invite_link       │           │ created_at   │
│ expires_at        │           │ updated_at   │
│ created_at        │           └──────────────┘
└───────────────────┘
         │
         │ 1
         │
┌───────────────────┐
│  audit_logs       │
│───────────────────│
│ id (PK)           │
│ actor (FK)───>     │
│ action_type       │
│ target_type       │
│ target_id         │
│ details (JSONB)   │
│ created_at        │
└───────────────────┘
```

**Relationships:**

- **User → VM Instances**: One user can have many VM instances (`ON DELETE CASCADE`)
- **User → Requests**: One user can submit many requests (`ON DELETE CASCADE`)
- **Request → VPN Invitations**: One request can have one invitation (`ON DELETE CASCADE`)
- **Request → VM Instances**: One request can result in one VM instance (`ON DELETE SET NULL`)
- **User → Audit Logs**: One user can create many audit entries

---

## Index Strategy

```sql
-- Fast lookup by user for VMs
CREATE INDEX idx_vm_instances_user_id ON vm_instances(user_id);

-- Fast lookup by user for requests
CREATE INDEX idx_requests_user_id ON requests(user_id);

-- Pending requests filter (admin workflow)
CREATE INDEX idx_requests_status ON requests(status) WHERE status = 'PENDING';

-- VM expiry checks (auto-suspend system)
CREATE INDEX idx_vm_instances_expires_at ON vm_instances(expires_at);

-- VM status queries
CREATE INDEX idx_vm_instances_status ON vm_instances(status);

-- Audit log lookups by target
CREATE INDEX idx_audit_logs_target ON audit_logs(target_type, target_id);

-- Audit log chronology
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- VPN invitation by token (lookup on connect)
CREATE INDEX idx_vpn_invitations_token ON vpn_invitations(invite_token);
```

---

## Seeded Data

The `seed.sql` file populates the database with the same 5 users, 8 VM instances, and 12 requests from `mockData.js`.

**Seed data summary:**

| Table | Count | Notes |
|-------|-------|-------|
| `users` | 5 | 1 ADMIN + 4 USERS |
| `vm_instances` | 8 | 7 RUNNING + 1 SUSPENDED, various expiry states |
| `requests` | 12 | 5 VPN + 7 VM, mixed statuses |
| `vpn_invitations` | 4 | Only for approved VPN requests |
| `audit_logs` | 8 | Static entries from original mock data |

---

## Setup Instructions

### Prerequisites

- PostgreSQL 15+ 
- `psql` CLI or a database GUI (DBeaver, pgAdmin)
- Node.js 20+ (for running seed scripts if using JS/TS)

### Initialize Database

```bash
# Create database
createdb akasa_db

# Run schema migration
psql -d akasa_db -f schema.sql

# Seed with sample data
psql -d akasa_db -f seed.sql
```

### Connection

```bash
# Default connection
psql -U postgres -d akasa_db

# Or via connection string
postgresql://postgres:password@localhost:5432/akasa_db
```

### Verify Schema

```sql
-- List all tables
\dt

-- Describe a table
\d vm_instances

-- Check counts
SELECT 'users' AS table_name, COUNT(*) FROM users
UNION ALL
SELECT 'vm_instances', COUNT(*) FROM vm_instances
UNION ALL
SELECT 'requests', COUNT(*) FROM requests
UNION ALL
SELECT 'vpn_invitations', COUNT(*) FROM vpn_invitations
UNION ALL
SELECT 'audit_logs', COUNT(*) FROM audit_logs;
```

---

*Database schema for AKASA Cloud Portal — Embedded Systems Course Project.*
</content>, 