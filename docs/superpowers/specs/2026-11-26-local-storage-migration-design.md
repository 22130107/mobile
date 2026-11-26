# Design Document: Supabase to LocalStorage Data Migration

- **Date:** 2026-11-26
- **Status:** Approved
- **Topic:** Migrate application data from remote Supabase database to offline browser `localStorage`.

---

## 1. Overview & Goals

### 1.1 Goal
Migrate the MobileVPS application from relying on a remote Supabase database instance to running entirely offline using the browser's `localStorage`. All initial application data currently residing on Supabase (12 stocks, 3 orders, 22 realized PnL entries) must be exported and bundled as initial seed data.

### 1.2 Non-Goals
- Adding complex multi-user sync or remote server synchronization.
- Modifying UI components or breaking existing component-to-service interfaces.

---

## 2. Architecture & Data Flow

### 2.1 Component Structure
```
[ UI Components ]
  - StockPortfolio.tsx
  - OrderBook.tsx
  - RealizedPnL.tsx
        │
        ▼ (calls async methods: getAll, create, update, delete)
[ Service Layer ]
  - stockService.ts
  - orderService.ts
  - pnlService.ts
        │
        ▼
[ LocalStorage Storage Engine ] (src/lib/localStorage.ts)
  - getItems<T>(key, defaultSeed)
  - setItems<T>(key, items)
  - resetToSeed()
        │
  ┌─────┴──────────────────┐
  ▼                        ▼
[ LocalStorage ]      [ Seed Data ] (src/data/seedData.ts)
  (Browser Store)       (12 stocks, 3 orders, 22 PnL)
```

### 2.2 Seed Data (`src/data/seedData.ts`)
Contains typed initial records exported from Supabase:
- `INITIAL_STOCKS: StockRow[]`: 12 stock records (HDC, VIX, GEX, BSR, CII, HSG, SSI, BVS, TCH, DXS, CEO, DIG).
- `INITIAL_ORDERS: OrderRow[]`: 3 order records (VGI, MBS, etc.).
- `INITIAL_REALIZED_PNL: RealizedPnLRow[]`: 22 realized profit/loss transactions.

### 2.3 Storage Engine (`src/lib/localStorage.ts`)
Provides robust key-based storage primitives:
- Keys:
  - `mobile_stocks_v1`
  - `mobile_orders_v1`
  - `mobile_realized_pnl_v1`
- Functions:
  - `getStorageData<T>(key: string, seed: T[]): T[]`: Reads from `localStorage`. If missing or invalid JSON, writes and returns `seed`.
  - `setStorageData<T>(key: string, data: T[]): void`: Serializes data to `localStorage`.
  - `resetAllStorage(): void`: Clears existing keys and re-populates with default seeds.

---

## 3. Services Implementation

Each service retains its exact method signatures and return types (`Promise<T>`), completely replacing the Supabase query builder with local array operations:

### 3.1 `stockService`
- `getAll(accountId = 1): Promise<StockRow[]>`: Filters by `account_id`, sorts ascending by `created_at`.
- `getById(id: string): Promise<StockRow | null>`: Finds by `id`.
- `getBySymbol(symbol: string, accountId = 1): Promise<StockRow | null>`: Case-insensitive match by `symbol` and `account_id`.
- `create(stock: StockInsert): Promise<StockRow>`: Assigns `id = crypto.randomUUID()`, sets `created_at` and `updated_at` to ISO string, saves and returns the new row.
- `update(id: string, updates: StockUpdate): Promise<StockRow>`: Updates fields, sets `updated_at`, saves and returns updated row.
- `delete(id: string): Promise<void>`: Removes record by `id`.
- `computeDisplayData(stock: StockRow)`: Preserved without any changes.

### 3.2 `orderService`
- `getAll(accountId = 1): Promise<OrderRow[]>`: Filters by `account_id`, sorts descending by `order_time` / `created_at`.
- `create(order: OrderInsert): Promise<OrderRow>`: Assigns `id = crypto.randomUUID()`, defaults `created_at` and timestamps, saves and returns.
- `update(id: string, updates: OrderUpdate): Promise<OrderRow>`: Modifies order fields and saves.
- `delete(id: string): Promise<void>`: Deletes specific order.
- `deleteAll(accountId = 1): Promise<void>`: Clears all orders for the given account.

### 3.3 `pnlService`
- `getAll(accountId = 1): Promise<RealizedPnLRow[]>`: Filters by `account_id`, sorts descending by `sell_date`.
- `create(pnl: RealizedPnLInsert): Promise<RealizedPnLRow>`: Assigns `id = crypto.randomUUID()`, adds timestamp, saves and returns.
- `update(id: string, updates: RealizedPnLUpdate): Promise<RealizedPnLRow>`: Updates and saves.
- `delete(id: string): Promise<void>`: Deletes specific PnL record.

---

## 4. Error Handling & Edge Cases
1. **Corrupted JSON / Quota Exceeded:** Wrapped in try/catch; falls back to seed data and logs helpful diagnostics.
2. **Missing Environment Variables:** The app no longer relies on `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY`. Supabase client imports are removed from active services.
3. **Data Mutation Persistence:** Changes made in UI (e.g. placing an order, buying a stock, deleting a PnL entry) are written to `localStorage` immediately and persist across page reloads.

---

## 5. Verification Plan
1. **Compilation & Linting:** Run TypeScript typecheck (`tsc -b`) to guarantee zero type errors.
2. **Initial Data Verification:** Load the application in browser and confirm that all 12 stocks, 3 orders, and 22 PnL records appear correctly.
3. **Mutation Verification:**
   - Create a new stock / buy transaction; verify it shows up and stays after page reload.
   - Cancel / delete an order; verify removal persists.
   - Edit a stock / update quantity; verify calculations update accurately.
