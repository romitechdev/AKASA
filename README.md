# AKASA — Syntesa Cloud Portal Dashboard

> Cloud Portal for VM & VPN request management, powered by React 19 + Vite 8.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Architecture](#architecture)
  - [Routing](#routing)
  - [Authentication](#authentication)
  - [State Management](#state-management)
  - [Data Layer](#data-layer)
- [Data Models](#data-models)
  - [User](#user)
  - [Virtual Machine Instance](#virtual-machine-instance)
  - [Request (VPN / VM)](#request)
- [Page Reference](#page-reference)
  - [Public Pages](#public-pages)
  - [User Pages](#user-pages)
  - [Admin Pages](#admin-pages)
- [Component Library](#component-library)
- [Design System — Karbit UI](#design-system--karbit-ui)
- [VPN Integration](#vpn-integration)
- [VM Lifecycle](#vm-lifecycle)
- [Admin Workflows](#admin-workflows)
  - [Approve / Deny](#approve--deny)
  - [Revisi](#revisi)
  - [VM Power Management](#vm-power-management)
  - [Edit Specifications](#edit-specifications)
  - [Delete VM](#delete-vm)
- [Auto-Expiry System](#auto-expiry-system)
- [Styling Guide](#styling-guide)

---

## Overview

**AKASA** is a single-page application (SPA) serving as the Cloud Portal Dashboard for **Syntesa Cloud**, a platform that provisions and manages:

- **Virtual Machines** — Linux VMs with configurable compute packages (SMALL / MEDIUM / LARGE), accessible via SSH.
- **VPN Access** — Netbird VPN invitation links for internal network access.

The portal supports two user roles:
- **User** — Request VPN/VM resources, view own requests, extend VM leases, confirm VM completion.
- **Admin** — Approve/deny/revisi requests, manage VMs (power on/off/restart/edit specs/delete), manage users, view audit logs.

> **Note:** This is a **prototype/demo** application. All data is mock data stored in memory via React state. There is no backend, no real database, and no actual VPN/VM provisioning.

---

## Tech Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Runtime** | React | ^19.2.6 | UI library |
| | React DOM | ^19.2.6 | DOM rendering |
| **Routing** | react-router-dom | ^7.15.1 | Client-side nested routing |
| **Icons** | lucide-react | ^1.6.0 | 30+ icons used throughout |
| **Build** | Vite | ^8.0.12 | Dev server + production build with HMR |
| **Dev** | ESLint | ^10.3.0 | Linting (flat config) |
| | @vitejs/plugin-react | ^6.0.1 | React Fast Refresh |
| **Fonts** | Inter + JetBrains Mono | via Google Fonts | UI typography |

---

## Project Structure

```
AKASA/
├── .gitignore
├── eslint.config.js              # ESLint flat config
├── index.html                    # Entry HTML (title: "AKASA", zoom: 1.08)
├── package.json                  # Dependencies + scripts
├── vite.config.js                # Vite + React plugin
├── KARBIT_UI_SPEC.md             # Design system specification reference
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
└── src/
    ├── main.jsx                  # App entry: BrowserRouter + AuthProvider
    ├── App.jsx                   # Router + ProtectedRoute wrapper
    ├── index.css                 # 1468-line Karbit UI design system (CSS-only)
    │
    ├── assets/
    │   ├── hero.png
    │   └── vite.svg
    │
    ├── components/
    │   ├── Layout.jsx            # Shell: topbar (48px) + sidebar (250px) + breadcrumbs
    │   ├── Modal.jsx             # Reusable dialog (Escape key, backdrop click)
    │   ├── StatusBadge.jsx       # Status indicator: Pending / Approved / Denied
    │   ├── RoleBadge.jsx         # Role indicator: Admin / User
    │   └── effect.jsx            # Typing animation effect component
    │
    ├── contexts/
    │   └── AuthContext.jsx       # Auth state via React Context API
    │
    ├── data/
    │   └── mockData.js           # All mock data: users, VM instances, requests
    │
    └── pages/
        ├── Dashboard.jsx         # Main dashboard with stats + recent requests
        ├── LoginPage.jsx         # Login page (Google mock + demo buttons)
        ├── VmRequestPage.jsx     # VM list with status/expiration tracking
        ├── VmNewRequest.jsx      # New VM request form with 3-column package selector
        ├── VmDetailPage.jsx      # Single VM detail + SSH info + confirm completed
        ├── VmExtendRequest.jsx   # VM lease extension form (1-90 days)
        ├── VmPlaceholder.jsx     # Coming Soon placeholder page
        ├── VpnRequestsPage.jsx   # VPN request list + invitation links + connection guide
        ├── VpnNewRequest.jsx     # New VPN request form
        ├── AdminVmControlPage.jsx  # Admin VM control panel (power/edit/delete)
        │
        └── admin/
            ├── AdminDashboard.jsx         # Admin overview with approve/deny
            ├── PendingRequests.jsx        # Pending request list with filters/search
            ├── RequestDetailView.jsx      # Detailed request review (approve/deny/revisi)
            ├── UserManagement.jsx         # User role management table
            └── AuditLogs.jsx              # System activity log table
```

---

## Getting Started

### Prerequisites

- Node.js 18+ (recommended: 20+)
- npm or pnpm

### Installation

```bash
git clone <repository-url>
cd AKASA
npm install
```

### Development

```bash
npm run dev
```

Starts the Vite dev server with Hot Module Replacement (HMR). Default URL: `http://localhost:5173`

---

## Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `vite` | Start development server with HMR |
| `build` | `vite build` | Production build to `dist/` |
| `lint` | `eslint .` | Run ESLint with flat config |
| `preview` | `vite preview` | Preview the production build locally |

---

## Architecture

### Routing

The application uses **React Router DOM v7** with nested routes and route protection.

**Route hierarchy:**

```
├── /login                    → LoginPage (redirect if already authenticated)
│
└── /* (all other routes)     → Layout (wrapped in ProtectedRoute)
    ├── /dashboard            → Dashboard
    │
    ├── /vpn                  → VpnRequestsPage
    ├── /vpn/new              → VpnNewRequest
    │
    ├── /vm                   → VmRequestPage
    ├── /vm/new               → VmNewRequest
    ├── /vm/extend/:id        → VmExtendRequest
    ├── /vm/:id               → VmDetailPage
    ├── /admin/vm/:id         → AdminVmControlPage (admin only)
    │
    ├── /admin                → AdminDashboard (admin only)
    ├── /admin/requests       → PendingRequests (admin only)
    ├── /admin/requests/:id   → RequestDetailView (admin only)
    ├── /admin/users          → UserManagement (admin only)
    ├── /admin/audit-logs     → AuditLogs (admin only)
    │
    └── /*                    → Redirect to /login or /dashboard
```

**Route protection (`ProtectedRoute` in `src/App.jsx:19`):**

- **Unauthenticated users** → redirected to `/login`
- **Non-admin users** accessing `/admin/*` → redirected to `/dashboard`
- **Admin users** → full access to all routes

### Authentication

Auth state is managed via **React Context API** in `src/contexts/AuthContext.jsx`.

```js
// AuthContext provides:
{
  user: UserObject | null,    // Currently logged-in user or null
  login: () => void,          // Log in as admin (Muhammad Istiqlal)
  loginAsUser: () => void,    // Log in as regular user (Azhar Dyaulhaq)
  logout: () => void,         // Clear user state
  isAdmin: boolean            // Derived from user?.role === 'ADMIN'
}
```

**Login page (`src/pages/LoginPage.jsx`) offers two demo entry points:**

1. **"Continue with Google"** — Mock button that logs in as admin (no actual OAuth flow)
2. **"Demo as User" / "Demo as Admin"** — Explicit role selection buttons

> No real authentication backend exists. This is purely for prototyping and demonstration purposes.

### State Management

The application uses **React's useState** for all state management. There is no external state library (Redux, Zustand, etc.).

- **Auth state** → `AuthContext` (React Context)
- **Mock data** → Imported from `mockData.js`, wrapped in `useState` at the page level
- **Form state** → Local component `useState` hooks
- **Modal state** → `modalType` string state in each page component

**Data mutation pattern:**

```js
// All data changes are direct array mutations via useState setters:
setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'APPROVED' } : r));
mockVmInstances.push(newVm);
vmInstance.expiresAt = newDate.toISOString();
```

### Data Layer

All data lives in **`src/data/mockData.js`** — three exported arrays:

- `mockUsers` — 5 users (1 admin + 4 users)
- `mockVmInstances` — 8 VM instances covering all status combinations
- `mockRequests` — 12 requests (5 VPN + 7 VM)

These arrays are imported into `useState` hooks at the page level. Mutations affect the local state copy only (not the original mock data singleton). This means: **changes are session-only and reset on page refresh.**

---

## Data Models

### User

```js
{
  id: string,              // Unique identifier (e.g., "1", "2")
  name: string,            // Full name
  email: string,           // Email address
  avatar: null,            // Not implemented (initials used instead)
  role: 'ADMIN' | 'USER',  // Access level
  createdAt: string,       // ISO 8601 timestamp
}
```

**Mock users:**

| ID | Name | Email | Role |
|----|------|-------|------|
| 1 | Muhammad Istiqlal | muhammadistiqlal.22064@mhs.unesa.ac.id | ADMIN |
| 2 | Azhar Dyaulhaq | azhar@mhs.unesa.ac.id | USER |
| 3 | Yunus Dhanky | yunus@mhs.unesa.ac.id | USER |
| 4 | Candra Bagus | candra@mhs.unesa.ac.id | USER |
| 5 | Helmy Lukmanulhakim | helmy@mhs.unesa.ac.id | USER |

### Virtual Machine Instance

```js
{
  id: string,                 // VM identifier (e.g., "vm-001")
  os: string,                 // OS image (e.g., "Ubuntu 24.04 LTS")
  ip: string,                 // IP address (e.g., "10.0.1.42")
  spec: 'SMALL' | 'MEDIUM' | 'LARGE',  // Compute package
  status: 'RUNNING' | 'SUSPENDED',      // Runtime state
  approvalStatus: string,     // Approval status
  userId: string,             // Requesting user ID
  requestRef: string,         // References the request (e.g., "req-vm-001")
  expiresAt: string,          // ISO 8601 expiration timestamp
  sshUsername: string,        // SSH login username
  password: string,           // SSH password
  finished: boolean,          // Whether user confirmed completion
  finishedAt: string | null,  // ISO 8601 completion timestamp
  usageGuide: null,           // Reserved for future use
}
```

**Compute package specs:**

| Package | CPU | RAM | Storage |
|---------|-----|-----|---------|
| SMALL | 1 vCPU | 1 GB | 10 GB SSD |
| MEDIUM | 2 vCPU | 4 GB | 20 GB SSD |
| LARGE | 4 vCPU | 8 GB | 40 GB SSD |

### Request

```js
{
  id: string,                  // Request ID (e.g., "req-001")
  userId: string,              // Requesting user ID
  user: UserObject,            // User reference (shallow copy)
  type: 'VPN' | 'VM',          // Request type
  status: 'PENDING' | 'APPROVED' | 'DENIED',  // Lifecycle status
  reason: string,              // User justification
  adminNote: string | null,    // Admin feedback (for denied/revisi)
  reviewedBy: string | null,   // Admin ID who reviewed
  reviewedAt: string | null,   // ISO 8601 review timestamp
  createdAt: string,           // ISO 8601 creation timestamp
  // VPN-only fields:
  vpnInvitation: {            // null if not approved yet
    id: string,
    inviteToken: string,
    inviteLink: string,
    expiresAt: string,
    createdAt: string
  } | null,
  // VM-only fields:
  sshUsername: string | null,
  spec: 'SMALL' | 'MEDIUM' | 'LARGE' | null,
  os: string | null,
}
```

---

## Page Reference

### Public Pages

#### `/login` — LoginPage

**Purpose:** Authentication entry point (demo mode).

**Features:**
- Split layout: hero image (left) + login card (right)
- "Continue with Google" button → logs in as admin
- "Demo as User" → logs in as regular user (Azhar Dyaulhaq)
- "Demo as Admin" → logs in as admin (Muhammad Istiqlal)
- Redirects to `/dashboard` if already authenticated

**Layout:** CSS class `.login-page` with `.login-page__left` (hero image with gradient overlay) and `.login-page__right` (login card).

---

### User Pages

#### `/dashboard` — Dashboard

**Purpose:** Main landing page after login.

**Features:**
- Typing animation: "Welcome back, [User Name]"
- 4 stat cards: Total Requests, Approved, Pending, Denied
- 2 action cards: Request VPN Access, Request Virtual Machine
- Recent requests table (top 5 by date)
- Admin sees all requests; users see only their own
- "View all" link with hover arrow animation

**Data filtering:**
```js
const userRequests = isAdmin
  ? mockRequests
  : mockRequests.filter(r => r.userId === user?.id);
```

---

#### `/vpn` — VpnRequestsPage

**Purpose:** View VPN requests, invitation links, and connection guide.

**Features:**
- Admin-only stat cards: Total, Approved, Pending, Denied
- Active invitations section with copy-to-clipboard
- "How to Connect" steps (1-4): Download Netbird → Run Client → Authenticate → Verify
- All requests table with status badges, reasons, admin notes
- Connection guide references: `https://netbird.io/docs/getting-started/installation`

**Copy-to-clipboard:**
```js
const copy = async (text, id) => {
  await navigator.clipboard.writeText(text);
  setCopiedId(id);
  setTimeout(() => setCopiedId(null), 2000);
};
```

---

#### `/vpn/new` — VpnNewRequest

**Purpose:** Submit a new VPN access request.

**Features:**
- Pre-filled email and name from auth context (disabled inputs)
- Required reason textarea with helper text
- Info alert about admin review process
- Submit button disabled until reason is filled
- Success state with auto-redirect to `/vpn` after 2 seconds

**Validation:**
- `reason.trim()` must be non-empty

---

#### `/vm` — VmRequestPage

**Purpose:** View all approved VM instances with status tracking.

**Features:**
- 3 stat cards: Total Approved, Running, Finished
- VM instances table with columns: ID, User (non-admin only), OS, Package, SSH User, VM Status, Expires, User Status
- **Auto-expiry detection** — `useEffect` with `setInterval` every 10 seconds checks if `expiresAt` has passed and auto-suspends
- Color-coded expiration: red = expired, amber = <7 days, normal = healthy
- "Extend" link when <30 days remaining
- Status badges: [RUNNING], [EXPIRED], [SUSPENDED], [FINISHED], [ACTIVE]

**Auto-expiry logic (`src/pages/VmRequestPage.jsx:31`):**
```js
useEffect(() => {
  vmInstances.forEach(vm => {
    if (vm.status === 'RUNNING' && vm.expiresAt && !vm.finished) {
      const daysLeft = Math.ceil((new Date(vm.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
      if (daysLeft < 0) {
        setVmInstances(prev => prev.map(v => v.id === vm.id ? { ...v, status: 'SUSPENDED' } : v));
      }
    }
  });
}, [checkCount]);
```

---

#### `/vm/new` — VmNewRequest

**Purpose:** Submit a new VM request.

**Features:**
- 3-column package selector grid (SMALL / MEDIUM / LARGE) with specs and notes
- MEDIUM is pre-selected and marked as "DEFAULT"
- SSH username input: lowercase alphanumeric only (auto-sanitized)
- Password input for SSH authentication
- OS dropdown: Ubuntu 24.04 LTS, Debian 12, Alpine Linux
- Justification textarea
- Submit with 800ms simulated delay
- Success state with checkmark icon, auto-redirect after 2 seconds
- Pushes new VM + new request to mock data arrays

**Package options:**
```js
{ id: 'small',  spec: 'SMALL',  cpu: 1, ram: '1 GB',  storage: '10 GB SSD' }
{ id: 'medium', spec: 'MEDIUM', cpu: 2, ram: '4 GB',  storage: '20 GB SSD' }  // DEFAULT
{ id: 'large',  spec: 'LARGE',  cpu: 4, ram: '8 GB',  storage: '40 GB SSD' }
```

**SSH username validation:**
```jsx
onChange={(e) => setSshUsername(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
```

**Generated data on submit:**
```js
newVm = {
  id: `vm-${Date.now().toString().slice(-6)}`,
  ip: `10.0.${random}.${random}`,
  spec: pkg.title,
  status: 'RUNNING',
  expiresAt: 30 days from now,
  finished: false,
  requestRef: `req-vm-${Date.now().toString().slice(-6)}`,
};
```

---

#### `/vm/:id` — VmDetailPage

**Purpose:** Single VM detail view with SSH connection info and actions.

**Features:**
- Split-panel layout: left (instance info + admin notice) / right (SSH connection + actions)
- Instance info: VM ID, OS, IP, Package with spec details, SSH User, Expiration (color-coded), Status
- SSH command display: `ssh username@ip`
- Connection steps: Open terminal → Run SSH command → Enter password → Verify connection
- **Confirm Completed** action — sets `finished: true` + `finishedAt` timestamp
- **Admin notice** — links to AdminVmControlPage for admins, informational message for users
- Auto-power-off when expired (checked every 10 seconds)
- Flash alerts for actions and auto-suspension

**Expiration display logic:**
```js
const daysLeft = Math.ceil((new Date(vm.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
const isUrgent = daysLeft < 7 && daysLeft >= 0;
const isExpired = daysLeft < 0;
// Color: var(--kb-error) if expired, var(--kb-warning) if urgent, default otherwise
```

---

#### `/vm/extend/:id` — VmExtendRequest

**Purpose:** Extend lease time for a VM instance.

**Features:**
- Number input: 1-90 days
- Validation: range 1-90, instance must exist
- Instance details preview: OS, IP, Spec, Expires
- On submit: extends `expiresAt` by adding N days
- Success state with auto-redirect after 2 seconds

**Extension logic:**
```js
const currentExp = new Date(vmInstance.expiresAt);
currentExp.setDate(currentExp.getDate() + daysNum);
vmInstance.expiresAt = currentExp.toISOString();
```

---

### Admin Pages

#### `/admin` — AdminDashboard

**Purpose:** Admin overview dashboard.

**Features:**
- 5 stat cards: Total Requests, Pending, Approved, Denied, Users
- Pending requests table with inline Approve/Deny buttons
- Inline approval modal (one-click approve)
- Inline denial modal with reason textarea
- "View all" link to `/admin/requests` with hover arrow animation
- Links to request detail pages

**Stats:**
```js
stats = [
  { label: 'Total Requests', value: requests.length },
  { label: 'Pending', value: pending.length },
  { label: 'Approved', value: approved.length },
  { label: 'Denied', value: denied.length },
  { label: 'Users', value: mockUsers.length },
];
```

---

#### `/admin/requests` — PendingRequests

**Purpose:** Full list of pending requests with filtering and search.

**Features:**
- Search bar: filter by user name or email
- Type filter dropdown: All types / VPN / VM
- Pending requests table: ID, User, Type, Reason, Submitted, Actions
- Approve/Deny buttons per row
- Approve modal (one-click)
- Deny modal with reason textarea
- Success/warning flash messages on actions
- Empty state with Inbox icon when no pending requests

**Filtering logic:**
```js
const pending = requests.filter(r => {
  if (r.status !== 'PENDING') return false;
  if (typeFilter !== 'ALL' && r.type !== typeFilter) return false;
  if (search) {
    const q = search.toLowerCase();
    return r.user.name.toLowerCase().includes(q) || r.user.email.toLowerCase().includes(q);
  }
  return true;
});
```

---

#### `/admin/requests/:id` — RequestDetailView

**Purpose:** Detailed request review page — the most complex page in the application.

**Features:**
- Split-panel layout: left (requester profile, justification, submitted time) / right (technical specs)
- **VPN requests:** Shows invite token/link when approved, Netbird badge when pending
- **VM requests:** Shows SSH username, IP, compute package with spec details, target OS
- **Actions row:** Approve, Deny, Revisi (VM only)
- Review metadata: who reviewed and when
- Admin note display for denied requests
- Three modals: Approve, Deny (with reason), Revisi (full spec editor)

**Revisi workflow:**
- Admin can modify spec, OS, and SSH username
- Auto-approves the request with the new specifications
- Optional revisi note for context
- Generates new VM parameters (IP, username)
- Updates both request and VM mock data

**Revisi modal fields:**
```js
revisiData = {
  spec: 'SMALL' | 'MEDIUM' | 'LARGE' | '',
  os: 'Ubuntu 24.04 LTS' | 'Debian 12' | 'Alpine Linux' | 'Ubuntu 22.04 LTS' | 'Debian 11' | 'CentOS Stream 9' | '',
  sshUsername: string,
}
```

---

#### `/admin/users` — UserManagement

**Purpose:** Manage users and their roles.

**Features:**
- User table: Name, Email, Role badge, Registration date, Request count
- Role badges: Admin (purple), User (gray)
- Search bar: filter by name or email
- Make Admin / Remove Admin button per row
- Role change confirmation modal
- **Cannot change own role** (disabled button with tooltip)

**Request count:**
```js
const reqCounts = useMemo(() => {
  const c = {};
  mockRequests.forEach(r => { c[r.userId] = (c[r.userId] || 0) + 1; });
  return c;
}, []);
```

---

#### `/admin/audit-logs` — AuditLogs

**Purpose:** System-wide activity trail (static mock data).

**Features:**
- Activity log table: Timestamp, Actor, Action Type, Target, Details
- Search bar: searches across all fields
- Color-coded action type badges:
  - `APPROVE_VM` → green (badge--approved)
  - `DENY_VM` → red (badge--denied)
  - `EXTEND_VM` → blue (badge--info)
  - `RESTART_VM` → amber (badge--pending)
  - `AUTO_SUSPEND` → red (badge--denied)
  - `EMAIL_NOTIF` → blue (badge--info)
- 8 static mock log entries
- SYSTEM actor displayed in muted color

**Action types:**

| Action | Trigger |
|--------|--------|
| `APPROVE_VM` | Admin approves a VM request |
| `DENY_VM` | Admin denies a VM request |
| `EXTEND_VM` | Admin extends VM lease |
| `RESTART_VM` | Admin restarts a VM |
| `AUTO_SUSPEND` | System auto-suspends expired VM |
| `EMAIL_NOTIF` | System sends notification email |

---

## Component Library

### `Layout.jsx`

**Purpose:** Application shell with topbar, sidebar, and breadcrumbs.

**Components:**
- **Topbar** (48px fixed height) — Brand name "AKASA.syntesa.net", user name + role, avatar (initials), logout button
- **Sidebar** (250px fixed width) — Scrollable sections: Main, Services, Administration (admin only)
  - Active link highlighting with `NavLink` active state
  - Pending requests badge count (dynamically computed)
  - Sections: Main (Dashboard), Services (VPN Access, Virtual Machines), Administration (Overview, Pending Requests, User Management, Audit Logs)
- **Breadcrumbs** — Dynamically generated from `useLocation()` pathname with `startsWith` checks
- **Content area** — `<Outlet />` renders the matched page

**Breadcrumbs logic:**
```js
const getBreadcrumbs = () => {
  const path = location.pathname;
  const crumbs = [{ label: 'Home', path: '/dashboard' }];
  if (path.startsWith('/vpn')) { crumbs.push({ label: 'VPN Access', path: '/vpn' }); ... }
  if (path.startsWith('/admin/requests/')) { crumbs.push(...); ... }
  // etc.
  return crumbs;
};
```

---

### `Modal.jsx`

**Purpose:** Reusable dialog component.

**Props:**
- `isOpen` (boolean) — Controls visibility
- `onClose` (function) — Close handler
- `title` (string) — Dialog title
- `children` (ReactNode) — Body content
- `footer` (ReactNode) — Footer buttons

**Features:**
- Backdrop click closes modal
- Escape key closes modal
- Body scroll lock when open
- `role="dialog"` and `aria-modal="true"` for accessibility

---

### `StatusBadge.jsx`

**Purpose:** Status indicator with dot + label.

**Props:**
- `status` (string) — 'PENDING' | 'APPROVED' | 'DENIED'
- `size` (string, optional) — Badge size variant

**Mapping:**
```js
{ PENDING: 'Pending', APPROVED: 'Approved', DENIED: 'Denied' }
```

---

### `RoleBadge.jsx`

**Purpose:** Role indicator badge.

**Props:**
- `role` (string) — 'ADMIN' | 'USER'

**Mapping:**
```js
{ ADMIN: 'Admin', USER: 'User' }
```

---

### `effect.jsx` (TypingEffect)

**Purpose:** Character-by-character typing animation.

**Props:**
- `text` (string) — Text to type
- `speed` (number) — Milliseconds per character (default: 70)
- `className` (string) — Additional CSS class

**Implementation:** Uses `setInterval` to append one character at a time, cleaned up on unmount or text change.

---

## Design System — Karbit UI

AKASA uses a custom design system called **Karbit UI** — "Structured Minimal Brutalism". All styles are defined in a single `src/index.css` file (1468 lines) using CSS custom properties. The design system specification is documented in `KARBIT_UI_SPEC.md`.

### Design Principles

1. **ZERO BORDER RADIUS** — `border-radius: 0px` on every element. No exceptions. Not buttons, not cards, not inputs, not badges.
2. **ZERO SHADOWS** — No `box-shadow` anywhere in the design system. Depth communicated through borders and background shifts.
3. **1px BORDERS ONLY** — All visual separation via thin structural 1px borders.
4. **GENEROUS WHITESPACE** — Cards use `padding: 24px` to `32px`. Sections separated by visible space.
5. **HIGH-CONTRAST MONOCHROMATIC** — White (#ffffff), light gray (#f8fafc), dark text (#0f172a) with restrained accent (#334155 / #2563eb).
6. **MONO SPACE METADATA** — All labels, captions, badges, table headers use monospace font, uppercase, wide letter-spacing.

### CSS Custom Properties

**Surface Colors:**
| Token | Hex | Usage |
|-------|-----|-------|
| `--kb-surface` | `#ffffff` | Main background, cards |
| `--kb-surface-muted` | `#f8fafc` | Alternate sections |
| `--kb-surface-dark` | `#0f172a` | Dark backgrounds |

**Text Colors:**
| Token | Hex | Usage |
|-------|-----|-------|
| `--kb-text-primary` | `#0f172a` | Headings, body |
| `--kb-text-secondary` | `#475569` | Supporting text |
| `--kb-text-muted` | `#94a3b8` | Placeholders, disabled |

**Accents & Status:**
| Token | Hex | Usage |
|-------|-----|-------|
| `--kb-accent` | `#334155` | Primary brand |
| `--kb-blue` | `#2563eb` | Interactive elements |
| `--kb-success` | `#16a34a` | Success state |
| `--kb-warning` | `#d97706` | Warning state |
| `--kb-error` | `#dc2626` | Error state |
| `--kb-info` | `#334155` | Info state |

**Typography:**
| Token | Font |
|-------|------|
| `--font-sans` | Inter, system-ui |
| `--font-mono` | JetBrains Mono, IBM Plex Mono |

### Layout CSS Classes

| Class | Description |
|-------|-------------|
| `.app-layout` | Full app container |
| `.app-topbar` | 48px fixed top bar |
| `.app-sidebar` | 250px fixed sidebar |
| `.app-main` | Main content area |
| `.app-content` | Page content wrapper |
| `.app-subheader` | Breadcrumbs area |

### Component CSS Classes

| Class | Description |
|-------|-------------|
| `.card` | Container card |
| `.card__header` | Card header |
| `.card__body` | Card body |
| `.card__body--flush` | Card body without padding |
| `.card__footer` | Card footer |
| `.stat-cards--4` | 4-column stat grid |
| `.stat-cards--5` | 5-column stat grid |
| `.stat-card` | Individual stat card |
| `.data-table` | Structured table |
| `.data-table-wrapper` | Scrollable table container |
| `.badge` | Base badge |
| `.badge--pending/--approved/--denied/--info/--admin/--user/--vm/--vpn` | Badge variants |
| `.btn--primary/--secondary/--danger/--link/--approve/--deny/--ghost` | Button variants |
| `.form-group` | Form field wrapper |
| `.form-input` | Text input |
| `.form-select` | Select dropdown |
| `.form-textarea` | Text area |
| `.modal-overlay` | Modal backdrop |
| `.modal` | Modal dialog |
| `.modal__header/--body/--footer` | Modal sections |
| `.alert--success/--warning/--danger/--info` | Alert variants |
| `.detail-split` | Two-column detail layout |
| `.detail-split__left/--right` | Detail columns |
| `.detail-panel` | Detail section |
| `.detail-panel__header/--body` | Panel sections |
| `.login-page/--left/--right` | Login page layout |
| `.vm-package-grid` | Package selector grid |

---

## VPN Integration

### Netbird VPN Setup

When a VPN request is approved, the system generates a Netbird invitation token and link.

**Invitation URL pattern:**
```
https://vpn.syntesa.net/invite?token=<token>
```

**Token format:** `nb-` prefix followed by alphanumeric characters (e.g., `nb-inv-d7h3j9k1l5p8n2`)

### Connection Guide (4 steps)

1. **Download Netbird** — Install from `https://netbird.io/docs/getting-started/installation`
2. **Run the Client** — Run `netbird up` in terminal
3. **Authenticate** — Browser redirect or use setup key from invitation link
4. **Verify Connection** — Run `netbird status` to confirm

**Copy-to-clipboard:**
- Active invitations display the invite link with a copy button
- Clicking copies the full invitation URL to clipboard
- Button shows "Copied" with checkmark for 2 seconds

---

## VM Lifecycle

### States

A VM goes through the following lifecycle states:

```
[PENDING] → [APPROVED] → [RUNNING] → [SUSPENDED] → [FINISHED]
                    ↓              ↓
              Auto-suspend     Manual/Confirm
              (expired)        completed
```

| State | Description |
|-------|-------------|
| **PENDING** | Request submitted, awaiting admin review |
| **APPROVED** | Admin approved, VM instance provisioned |
| **RUNNING** | VM is active and accessible via SSH |
| **SUSPENDED** | VM is powered off (auto-expiry or manual) |
| **FINISHED** | User confirmed completion |

### Lease Management

- **Default lease:** 30 days from creation/approval
- **Extension:** User can request extension of 1-90 days (available when <30 days remaining)
- **Auto-suspend:** Expired VMs are automatically suspended by the 10-second polling system
- **Expiration indicators:**
  - Red (color: `--kb-error`): Expired (days < 0)
  - Amber (color: `--kb-warning`): Urgent (<7 days remaining)
  - Normal: Healthy (>7 days remaining)

---

## Admin Workflows

### Approve / Deny

**Flow:**
1. Admin views pending requests (AdminDashboard or PendingRequests)
2. Clicks "Approve" or "Deny" button
3. **Approve modal** — One-click confirmation, generates VPN invitation or VM parameters
4. **Deny modal** — Requires reason text, stores in `adminNote`
5. Request status updated: `PENDING` → `APPROVED` or `PENDING` → `DENIED`
6. `reviewedBy` and `reviewedAt` are set on the request

**Flash messages:**
- Approve: `"Request from [Name] approved."`
- Deny: `"Request from [Name] denied."`

### Revisi

**Revisi** is a unique admin workflow for VM requests. Instead of denying a request, the admin can modify its specifications and auto-approve.

**Flow:**
1. Admin opens request detail page
2. Clicks "Revisi" button (VM requests only)
3. Revisi modal opens with spec editor:
   - Package/Specification: SMALL / MEDIUM / LARGE
   - OS/Image: dropdown with 6 options
   - SSH Username: text input (optional, keep current if empty)
   - Revisi Note: optional textarea for context
4. Clicks "Save Revisi"
5. Request is **auto-approved** with new specifications
6. New VM parameters generated (IP, username)
7. Admin note updated: `"Revisi: Spec changed to X / OS: Y / SSH: Z. Note: ..."`

**Revisi is NOT available for VPN requests** (only VM).

### VM Power Management

Available in **AdminVmControlPage** (`/admin/vm/:id`).

| Action | Effect | Conditions |
|--------|--------|------------|
| **Power On** | Sets status to `RUNNING` | VM must be SUSPENDED, not finished, not auto-suspended |
| **Power Off** | Sets status to `SUSPENDED` | VM must be RUNNING, not finished, not auto-suspended |
| **Restart** | SUSPENDED → (1.5s delay) → RUNNING | VM must be RUNNING, not finished, not auto-suspended |

**Confirmation modals:**
- Power Off: Warning alert about user losing access
- Power On: Info alert about SSH accessibility

**Disabled states:** Actions disabled when VM is completed or auto-suspended.

### Edit Specifications

Available in **AdminVmControlPage**.

**Fields:**
- Package/Specification: SMALL / MEDIUM / LARGE
- OS/Image: 6 OS options (keep current if none selected)
- SSH Username: text input (keep current if empty)

**Disabled when:** VM is finished or auto-suspended.

### Delete VM

Available in **AdminVmControlPage**.

- Confirmation modal with danger alert
- Permanent deletion (no undo)
- Redirects to `/vm` after 1.5 seconds
- Warning: "Data inside the VM will be lost and cannot be recovered."

---

## Auto-Expiry System

The application implements a **10-second polling system** to detect expired VMs and auto-suspend them. This logic exists in three pages:

| Page | File | Line |
|------|------|------|
| VM List | `src/pages/VmRequestPage.jsx` | 13, 31 |
| VM Detail | `src/pages/VmDetailPage.jsx` | 24, 34 |
| Admin VM Control | `src/pages/AdminVmControlPage.jsx` | 29, 40 |

**Implementation:**
```js
// Every 10 seconds, increment checkCount
useEffect(() => {
  const interval = setInterval(() => setCheckCount(c => c + 1), 10000);
  return () => clearInterval(interval);
}, []);

// On each checkCount change, evaluate expiry
useEffect(() => {
  if (!vm || vm.status === 'SUSPENDED' || !vm.expiresAt) return;
  const daysLeft = Math.ceil((new Date(vm.expiresAt) - new Date()) / (1000 * 60 * 60 * 24));
  if (daysLeft < 0) {
    setVmInstances(prev => prev.map(v => v.id === vm.id ? { ...v, status: 'SUSPENDED' } : v));
    flash('VM automatically suspended: lease expired.', 'warning');
  }
}, [vm, checkCount]);
```

**Auto-suspended state:** Displayed as `[ AUTO-SUSPENDED ]` badge with red background.

---

## Styling Guide

### CSS Architecture

All styles are in a **single file**: `src/index.css` (1468 lines). No CSS-in-JS, no CSS modules, no Tailwind. Pure CSS with:

- CSS custom properties (CSS variables) in `:root`
- BEM-like naming convention (`.component__element--modifier`)
- Utility classes for spacing and typography

### Font Loading

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap');
```

- **Inter** — All body text, headings, labels
- **JetBrains Mono** — All metadata, badges, table headers, code snippets

### Typography Scale

| Element | Font | Size | Case |
|---------|------|------|------|
| Labels, captions, badges, headers | JetBrains Mono | 0.75rem | UPPERCASE, tracking 0.1em |
| Body text | Inter | 0.9rem | sentence case |
| Headings | Inter | 1rem+ | sentence case, weight 600 |
| Code/mono | JetBrains Mono | 0.75-0.85rem | lowercase |
| Muted text | Inter | 0.75-0.85rem | sentence case |

### Spacing

| Utility | Value | Usage |
|---------|-------|-------|
| `mb-4` | 1rem (16px) | Margin bottom on page header |
| `mb-lg` | 2rem (32px) | Margin bottom on cards |
| `mb-md` | 1rem (16px) | Margin bottom on modal forms |
| `mt-md` | 1rem (16px) | Margin top on modal forms |
| `mt-lg` | 2rem (32px) | Margin top |
| `gap-2` | 0.5rem (8px) | Button/element spacing |
| `gap-4` | 1rem (16px) | Grid spacing |

### Table Styling

- **Header row:** Bold uppercase monospace labels, muted color, bottom border
- **Row hover:** Background shifts to `--kb-surface-muted` (`#f8fafc`)
- **Cell separators:** `border-bottom: 1px solid --kb-border`
- **Action buttons:** Right-aligned in last column
- **Reason column:** Truncated with overflow ellipsis

### Responsive Breakpoint

| Breakpoint | Behavior |
|------------|----------|
| `max-width: 768px` | Sidebar hidden, grids collapse to single column |

### Alert System

| Type | CSS Class | Icon |
|------|-----------|------|
| Success | `.alert--success` | CheckCircle |
| Warning | `.alert--warning` | Clock |
| Danger | `.alert--danger` | AlertCircle |
| Info | `.alert--info` | Info |

### Button Variants

| Variant | Background | Text | Usage |
|---------|-----------|------|-------|
| `btn--primary` | `--kb-blue` | white | Main actions |
| `btn--secondary` | transparent, `--kb-border` | `--kb-text-primary` | Secondary actions |
| `btn--danger` | `--kb-error` | white | Destructive actions |
| `btn--approve` | green tint | green | Approve actions |
| `btn--deny` | red tint | red | Deny actions |
| `btn--link` | transparent | accent | Inline links |
| `btn--ghost` | transparent | text | Icon buttons |

---

*Built with React 19, Vite 8, and Karbit UI Design System.*
*Prototype application — no backend, no real data persistence.*
