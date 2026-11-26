import { getStorageData, setStorageData, STORAGE_KEYS } from '../lib/localStorage';
import { INITIAL_REALIZED_PNL } from '../data/seedData';
import type { RealizedPnLRow, RealizedPnLInsert, RealizedPnLUpdate } from '../types/database';

export const pnlService = {
  /**
   * Lấy tất cả lãi lỗ đã thực hiện theo tài khoản
   */
  async getAll(accountId: number = 1): Promise<RealizedPnLRow[]> {
    const items = getStorageData<RealizedPnLRow>(STORAGE_KEYS.PNL, INITIAL_REALIZED_PNL);
    return items
      .filter((item) => item.account_id === accountId)
      .sort((a, b) => {
        const diff = (b.sell_date || '').localeCompare(a.sell_date || '');
        if (diff !== 0) return diff;
        return (b.created_at || '').localeCompare(a.created_at || '');
      });
  },

  /**
   * Thêm mới bản ghi chốt lãi lỗ
   */
  async create(pnl: RealizedPnLInsert): Promise<RealizedPnLRow> {
    const items = getStorageData<RealizedPnLRow>(STORAGE_KEYS.PNL, INITIAL_REALIZED_PNL);
    const now = new Date().toISOString();
    const newPnL: RealizedPnLRow = {
      id: pnl.id ?? crypto.randomUUID(),
      sell_date: pnl.sell_date ?? now.slice(0, 10),
      symbol: pnl.symbol.toUpperCase(),
      pnl_amount: pnl.pnl_amount,
      pnl_percent: pnl.pnl_percent,
      account_id: pnl.account_id ?? 1,
      created_at: now,
    };

    items.push(newPnL);
    setStorageData(STORAGE_KEYS.PNL, items);
    return newPnL;
  },

  /**
   * Cập nhật bản ghi chốt lãi lỗ
   */
  async update(id: string, updates: RealizedPnLUpdate): Promise<RealizedPnLRow> {
    const items = getStorageData<RealizedPnLRow>(STORAGE_KEYS.PNL, INITIAL_REALIZED_PNL);
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error(`RealizedPnL record with id ${id} not found`);
    }

    const existing = items[index];
    const updatedPnL: RealizedPnLRow = {
      ...existing,
      ...updates,
      symbol: updates.symbol ? updates.symbol.toUpperCase() : existing.symbol,
    };

    items[index] = updatedPnL;
    setStorageData(STORAGE_KEYS.PNL, items);
    return updatedPnL;
  },

  /**
   * Xóa bản ghi chốt lãi lỗ
   */
  async delete(id: string): Promise<void> {
    const items = getStorageData<RealizedPnLRow>(STORAGE_KEYS.PNL, INITIAL_REALIZED_PNL);
    const filtered = items.filter((item) => item.id !== id);
    setStorageData(STORAGE_KEYS.PNL, filtered);
  },
};
