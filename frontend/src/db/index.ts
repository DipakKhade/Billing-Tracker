import Dexie, { type Table } from 'dexie';

export interface PendingBill {
  id?: number;
  projectId: number;
  billNo: string;
  billAmount: number;
  billDate: string;
  synced: boolean;
  createdAt: string;
  retryCount: number;
}

class OfflineDB extends Dexie {
  pendingBills!: Table<PendingBill>;

  constructor() {
    super('BillOfflineDB');
    this.version(1).stores({
      pendingBills: '++id, projectId, billNo, synced, createdAt',
    });
  }

  async clearAllBills() {
    await this.pendingBills.clear();
  }
}

export const offlineDb = new OfflineDB();