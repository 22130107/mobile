import { getStorageData, setStorageData, STORAGE_KEYS } from '../lib/localStorage';
import { INITIAL_STOCKS } from '../data/seedData';
import type { StockRow, StockInsert, StockUpdate } from '../types/database';

export const stockService = {
  /**
   * Lấy tất cả cổ phiếu theo tài khoản
   */
  async getAll(accountId: number = 1): Promise<StockRow[]> {
    const items = getStorageData<StockRow>(STORAGE_KEYS.STOCKS, INITIAL_STOCKS);
    return items
      .filter((item) => item.account_id === accountId)
      .sort((a, b) => (a.created_at || '').localeCompare(b.created_at || ''));
  },

  /**
   * Lấy 1 cổ phiếu theo ID
   */
  async getById(id: string): Promise<StockRow | null> {
    const items = getStorageData<StockRow>(STORAGE_KEYS.STOCKS, INITIAL_STOCKS);
    const found = items.find((item) => item.id === id);
    return found || null;
  },

  /**
   * Lấy cổ phiếu theo mã
   */
  async getBySymbol(symbol: string, accountId: number = 1): Promise<StockRow | null> {
    const items = getStorageData<StockRow>(STORAGE_KEYS.STOCKS, INITIAL_STOCKS);
    const targetSymbol = symbol.toUpperCase();
    const found = items.find(
      (item) => item.symbol.toUpperCase() === targetSymbol && item.account_id === accountId
    );
    return found || null;
  },

  /**
   * Thêm mới cổ phiếu (Mua)
   */
  async create(stock: StockInsert): Promise<StockRow> {
    const items = getStorageData<StockRow>(STORAGE_KEYS.STOCKS, INITIAL_STOCKS);
    const now = new Date().toISOString();
    const newStock: StockRow = {
      id: stock.id ?? crypto.randomUUID(),
      symbol: stock.symbol.toUpperCase(),
      cost_price: stock.cost_price,
      market_price: stock.market_price,
      total_qty: stock.total_qty,
      normal_qty: stock.normal_qty ?? 0,
      fs_qty: stock.fs_qty ?? 0,
      sellable_qty: stock.sellable_qty ?? 0,
      outroom: stock.outroom ?? 0,
      other_qty: stock.other_qty ?? 0,
      cpct_bonus: stock.cpct_bonus ?? 0,
      t0: stock.t0 ?? 0,
      t1: stock.t1 ?? 0,
      t2: stock.t2 ?? 0,
      account_id: stock.account_id ?? 1,
      created_at: now,
      updated_at: now,
    };

    items.push(newStock);
    setStorageData(STORAGE_KEYS.STOCKS, items);
    return newStock;
  },

  /**
   * Cập nhật cổ phiếu
   */
  async update(id: string, updates: StockUpdate): Promise<StockRow> {
    const items = getStorageData<StockRow>(STORAGE_KEYS.STOCKS, INITIAL_STOCKS);
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error(`Stock with id ${id} not found`);
    }

    const existing = items[index];
    const updatedStock: StockRow = {
      ...existing,
      ...updates,
      symbol: updates.symbol ? updates.symbol.toUpperCase() : existing.symbol,
      updated_at: new Date().toISOString(),
    };

    items[index] = updatedStock;
    setStorageData(STORAGE_KEYS.STOCKS, items);
    return updatedStock;
  },

  /**
   * Xóa cổ phiếu (Bán hết)
   */
  async delete(id: string): Promise<void> {
    const items = getStorageData<StockRow>(STORAGE_KEYS.STOCKS, INITIAL_STOCKS);
    const filtered = items.filter((item) => item.id !== id);
    setStorageData(STORAGE_KEYS.STOCKS, filtered);
  },

  /**
   * Tính toán dữ liệu hiển thị từ StockRow
   */
  computeDisplayData(stock: StockRow) {
    const totalCapital = stock.cost_price * stock.total_qty * 1000;
    const marketValue = stock.market_price * stock.total_qty * 1000;
    const pnlAmount = marketValue - totalCapital;
    const pnlPercent = totalCapital > 0 ? ((pnlAmount / totalCapital) * 100) : 0;
    const isPositive = pnlAmount >= 0;

    return {
      id: stock.id,
      symbol: stock.symbol,
      costPrice: stock.cost_price.toFixed(2),
      marketPrice: stock.market_price.toFixed(2),
      quantity: stock.total_qty.toLocaleString('en-US'),
      pnlPercent: `${isPositive ? '+' : ''}${pnlPercent.toFixed(2)}%`,
      isPositive,
      totalCapital: totalCapital.toLocaleString('en-US'),
      marketValue: marketValue.toLocaleString('en-US'),
      pnlAmount: `${isPositive ? '+' : ''}${pnlAmount.toLocaleString('en-US')}`,
      totalQty: stock.total_qty.toLocaleString('en-US'),
      normalQty: stock.normal_qty.toLocaleString('en-US'),
      fsQty: stock.fs_qty.toLocaleString('en-US'),
      sellableQty: stock.sellable_qty.toLocaleString('en-US'),
      outroom: stock.outroom.toLocaleString('en-US'),
      otherQty: stock.other_qty.toLocaleString('en-US'),
      cpctBonus: stock.cpct_bonus.toLocaleString('en-US'),
      t0: stock.t0.toLocaleString('en-US'),
      t1: stock.t1.toLocaleString('en-US'),
      t2: stock.t2.toLocaleString('en-US'),
    };
  },
};
