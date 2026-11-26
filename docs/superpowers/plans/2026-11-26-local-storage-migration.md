# LocalStorage Data Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate application data from remote Supabase to browser `localStorage` using live Supabase data as seed, decoupling the application completely from Supabase while preserving all service interfaces.

**Architecture:** Create a typed seed data file with all 12 stocks, 3 orders, and 22 PnL records. Implement a generic `localStorage` helper (`src/lib/localStorage.ts`) that initializes from seed data on first access. Update `stockService.ts`, `orderService.ts`, and `pnlService.ts` to perform CRUD operations synchronously in `localStorage` wrapped in Promises, maintaining exact method signatures.

**Tech Stack:** TypeScript, React, Vite, LocalStorage API

## Global Constraints
- Do not modify existing UI components (`StockPortfolio.tsx`, `OrderBook.tsx`, `RealizedPnL.tsx`).
- Preserve all existing method signatures and return types on `stockService`, `orderService`, and `pnlService`.
- No remote network requests required for data operations.
- Ensure strict TypeScript compilation (`tsc -b`) succeeds with 0 errors.

---

### Task 1: Create Seed Data File

**Files:**
- Create: `src/data/seedData.ts`
- Source data: `temp_supabase_dump.json`

**Interfaces:**
- Produces:
  - `INITIAL_STOCKS: StockRow[]`
  - `INITIAL_ORDERS: OrderRow[]`
  - `INITIAL_REALIZED_PNL: RealizedPnLRow[]`

- [ ] **Step 1: Write `src/data/seedData.ts` with typed exported Supabase data**
Generate `src/data/seedData.ts` importing types from `../types/database` and exporting `INITIAL_STOCKS`, `INITIAL_ORDERS`, and `INITIAL_REALIZED_PNL`.

- [ ] **Step 2: Verify `src/data/seedData.ts` syntax and record counts**
Run node verification script to confirm exports exist and counts match:
```bash
node -e "
const fs = require('fs');
const content = fs.readFileSync('src/data/seedData.ts', 'utf8');
console.log('File size:', content.length);
"
```

- [ ] **Step 3: Run TypeScript compiler to ensure valid typing**
```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**
```bash
git add src/data/seedData.ts
git commit -m "feat: add initial seed data from Supabase"
```

---

### Task 2: Implement Local Storage Utilities

**Files:**
- Create: `src/lib/localStorage.ts`
- Reference: `src/data/seedData.ts`

**Interfaces:**
- Produces:
  - `STORAGE_KEYS = { STOCKS: 'mobile_stocks_v1', ORDERS: 'mobile_orders_v1', PNL: 'mobile_realized_pnl_v1' }`
  - `getStorageData<T>(key: string, defaultSeed: T[]): T[]`
  - `setStorageData<T>(key: string, data: T[]): void`
  - `resetAllStorage(): void`

- [ ] **Step 1: Write `src/lib/localStorage.ts` implementation**
Implement safe read/write with JSON parsing, error catch fallback, and seed initialization.

- [ ] **Step 2: Run TypeScript compiler check**
```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**
```bash
git add src/lib/localStorage.ts
git commit -m "feat: add localStorage utility layer with seed fallback"
```

---

### Task 3: Refactor Services to LocalStorage

**Files:**
- Modify: `src/services/stockService.ts`
- Modify: `src/services/orderService.ts`
- Modify: `src/services/pnlService.ts`

**Interfaces:**
- Consumes: `src/lib/localStorage.ts`, `src/data/seedData.ts`, `src/types/database.ts`
- Produces:
  - `stockService`: `getAll`, `getById`, `getBySymbol`, `create`, `update`, `delete`, `computeDisplayData`
  - `orderService`: `getAll`, `create`, `update`, `delete`, `deleteAll`
  - `pnlService`: `getAll`, `create`, `update`, `delete`

- [x] **Step 1: Rewrite `src/services/stockService.ts` to use `localStorage`**
Replace `supabase` queries with `getStorageData` / `setStorageData` from `../lib/localStorage`.
Generate UUID with `crypto.randomUUID()` on `create`. Sort by `created_at` in `getAll`.

- [x] **Step 2: Rewrite `src/services/orderService.ts` to use `localStorage`**
Replace `supabase` queries with `getStorageData` / `setStorageData`.
Generate UUID on `create`. Sort by `order_time` / `created_at` descending in `getAll`.

- [x] **Step 3: Rewrite `src/services/pnlService.ts` to use `localStorage`**
Replace `supabase` queries with `getStorageData` / `setStorageData`.
Generate UUID on `create`. Sort by `sell_date` descending in `getAll`.

- [x] **Step 4: Verify type safety and no unused Supabase imports**
```bash
npx tsc --noEmit
```

- [x] **Step 5: Commit**
```bash
git add src/services/stockService.ts src/services/orderService.ts src/services/pnlService.ts
git commit -m "feat: migrate stock, order, and pnl services to localStorage"
```

---

### Task 4: End-to-End Verification and Cleanup

**Files:**
- Remove: `temp_supabase_dump.json`

- [x] **Step 1: Build the project to verify full bundle compilation**
```bash
npm run build
```

- [x] **Step 2: Verify in browser that local data loads and mutates correctly**
Test using browser tool/subagent on `http://localhost:5173/`:
- Open Stock Portfolio: verify 12 stocks show up.
- Open Order Book: verify 3 orders show up.
- Open Realized PnL: verify 22 PnL records show up.
- Add a test order / stock mutation, reload the browser tab, and verify data persists.

- [x] **Step 3: Clean up temporary dump file**
```bash
Remove-Item temp_supabase_dump.json
```

- [x] **Step 4: Commit and finalize**
```bash
git add -A
git commit -m "chore: cleanup and verify offline local storage migration"
```
