import { useEffect, useRef } from 'react';
import { offlineDb } from '../db';
import NetworkManager from '../network';
import { API_URL } from '../config';

export const useBillSync = () => {
  const isSyncing = useRef(false);

  const syncPendingBills = async () => {
    if (isSyncing.current) return;
    isSyncing.current = true;

    try {
      const pending = (await offlineDb.pendingBills.toArray()).filter(x => !x.synced);
        console.log("pending----->", pending);
      for (const bill of pending) {
        try {
          const res = await fetch(`${API_URL}/bill/add_bill`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              projectId: bill.projectId,
              billNo: bill.billNo,
              billAmount: bill.billAmount,
              billDate: bill.billDate,
            }),
          });

          if (res.ok) {
            await offlineDb.pendingBills.update(bill.id!, { synced: true });
          } else {
            await offlineDb.pendingBills.update(bill.id!, {
              retryCount: (bill.retryCount ?? 0) + 1,
            });
          }
        } catch {
          await offlineDb.pendingBills.update(bill.id!, {
            retryCount: (bill.retryCount ?? 0) + 1,
          });
        }
      }
    } finally {
      isSyncing.current = false;
    }
  };

  useEffect(() => {
    const unsubscribe = NetworkManager.subscribe((online) => {
      if (online) syncPendingBills();
    });
    return unsubscribe;
  }, []);

  return { syncPendingBills };
};