import { getStorageData, setStorageData, STORAGE_KEYS } from '../lib/localStorage';
import { INITIAL_ORDERS } from '../data/seedData';
import type { OrderRow, OrderInsert, OrderUpdate } from '../types/database';

export const orderService = {
  /**
   * Lấy tất cả lệnh theo tài khoản
   */
  async getAll(accountId: number = 1): Promise<OrderRow[]> {
    const items = getStorageData<OrderRow>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    return items
      .filter((item) => item.account_id === accountId)
      .sort((a, b) => {
        if (b.order_time !== a.order_time) {
          return (b.order_time || '').localeCompare(a.order_time || '');
        }
        return (b.created_at || '').localeCompare(a.created_at || '');
      });
  },

  /**
   * Thêm mới lệnh
   */
  async create(order: OrderInsert): Promise<OrderRow> {
    const items = getStorageData<OrderRow>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    const now = new Date();
    const defaultTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newOrder: OrderRow = {
      id: order.id ?? crypto.randomUUID(),
      symbol: order.symbol.toUpperCase(),
      side: order.side,
      order_type: order.order_type ?? 'Thường',
      qty: order.qty,
      price: order.price,
      matched_qty: order.matched_qty ?? 0,
      matched_price: order.matched_price ?? null,
      status: order.status,
      order_time: order.order_time ?? defaultTime,
      account_id: order.account_id ?? 1,
      created_at: now.toISOString(),
    };

    items.push(newOrder);
    setStorageData(STORAGE_KEYS.ORDERS, items);
    return newOrder;
  },

  /**
   * Cập nhật lệnh
   */
  async update(id: string, updates: OrderUpdate): Promise<OrderRow> {
    const items = getStorageData<OrderRow>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error(`Order with id ${id} not found`);
    }

    const existing = items[index];
    const updatedOrder: OrderRow = {
      ...existing,
      ...updates,
      symbol: updates.symbol ? updates.symbol.toUpperCase() : existing.symbol,
    };

    items[index] = updatedOrder;
    setStorageData(STORAGE_KEYS.ORDERS, items);
    return updatedOrder;
  },

  /**
   * Xóa 1 lệnh (Hủy lệnh)
   */
  async delete(id: string): Promise<void> {
    const items = getStorageData<OrderRow>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    const filtered = items.filter((item) => item.id !== id);
    setStorageData(STORAGE_KEYS.ORDERS, filtered);
  },

  /**
   * Hủy tất cả lệnh
   */
  async deleteAll(accountId: number = 1): Promise<void> {
    const items = getStorageData<OrderRow>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    const filtered = items.filter((item) => item.account_id !== accountId);
    setStorageData(STORAGE_KEYS.ORDERS, filtered);
  },
};
