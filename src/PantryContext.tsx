import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { PantryItem, PantryBatch, StorageLocation, ActivityLog, RestockItem, ExpiryStatus } from './types';
import { pantryDB } from './db/pantryDB';
import { differenceInDays, isBefore, isAfter, addDays, startOfDay } from 'date-fns';

interface PantryContextType {
  items: PantryItem[];
  batches: PantryBatch[];
  locations: StorageLocation[];
  restockItems: RestockItem[];
  logs: ActivityLog[];
  loading: boolean;
  refreshData: () => Promise<void>;
  getItemStats: (itemId: string) => { totalQuantity: number; status: ExpiryStatus; nextExpiry?: number };
  getBatchStatus: (batch: PantryBatch) => ExpiryStatus;
  addItemWithBatch: (item: PantryItem, batch: PantryBatch) => Promise<void>;
  deleteItem: (itemId: string) => Promise<void>;
  deleteBatch: (batchId: string) => Promise<void>;
  updateItem: (item: PantryItem) => Promise<void>;
  updateBatch: (batch: PantryBatch) => Promise<void>;
  addLocation: (loc: StorageLocation) => Promise<void>;
  deleteLocation: (id: string) => Promise<void>;
  updateBatchQuantity: (batchId: string, itemId: string, change: number, actionType: ActivityLog['actionType'], notes?: string) => Promise<void>;
  exportUserData: () => Promise<void>;
  importUserData: (data: any) => Promise<void>;
}

const PantryContext = createContext<PantryContextType | undefined>(undefined);

export function PantryProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<PantryItem[]>([]);
  const [batches, setBatches] = useState<PantryBatch[]>([]);
  const [locations, setLocations] = useState<StorageLocation[]>([]);
  const [restockItems, setRestockItems] = useState<RestockItem[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      await pantryDB.seedSampleData();
      const [i, b, l, r, lg] = await Promise.all([
        pantryDB.getItems(),
        pantryDB.getBatches(),
        pantryDB.getLocations(),
        pantryDB.getRestockItems(),
        pantryDB.getLogs()
      ]);
      setItems(i);
      setBatches(b);
      setLocations(l);
      setRestockItems(r);
      setLogs(lg.sort((a, b) => b.actionDate - a.actionDate));
    } catch (error) {
      console.error('Failed to load storage:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const getBatchStatus = (batch: PantryBatch): ExpiryStatus => {
    if (batch.isDiscarded || batch.quantity <= 0) return 'Out of Stock';
    const now = startOfDay(new Date());
    const expiry = startOfDay(new Date(batch.expiryDate));
    
    if (isBefore(expiry, now)) return 'Expired';
    if (isBefore(expiry, addDays(now, 14))) return 'Near Expiry';
    return 'Fresh';
  };

  const getItemStats = (itemId: string) => {
    const itemBatches = batches.filter(b => b.pantryItemId === itemId && !b.isDiscarded);
    const totalQuantity = itemBatches.reduce((sum, b) => sum + b.quantity, 0);
    
    if (totalQuantity <= 0) return { totalQuantity, status: 'Out of Stock' as ExpiryStatus };

    const statuses = itemBatches.map(getBatchStatus);
    const nextExpiry = itemBatches.length > 0 ? Math.min(...itemBatches.map(b => b.expiryDate)) : undefined;

    let status: ExpiryStatus = 'Fresh';
    if (statuses.includes('Expired')) status = 'Expired';
    else if (statuses.includes('Near Expiry')) status = 'Near Expiry';

    return { totalQuantity, status, nextExpiry };
  };

  const addItemWithBatch = async (item: PantryItem, batch: PantryBatch) => {
    await pantryDB.saveItem(item);
    await pantryDB.saveBatch(batch);
    await refreshData();
  };

  const deleteItem = async (itemId: string) => {
    await pantryDB.deleteItem(itemId);
    await refreshData();
  };

  const deleteBatch = async (batchId: string) => {
    await pantryDB.deleteBatch(batchId);
    await refreshData();
  };

  const updateItem = async (item: PantryItem) => {
    await pantryDB.saveItem(item);
    await refreshData();
  };

  const updateBatch = async (batch: PantryBatch) => {
    await pantryDB.saveBatch(batch);
    await refreshData();
  };

  const addLocation = async (loc: StorageLocation) => {
    await pantryDB.saveLocation(loc);
    await refreshData();
  };

  const deleteLocation = async (id: string) => {
    await pantryDB.deleteLocation(id);
    await refreshData();
  };

  const updateBatchQuantity = async (batchId: string, itemId: string, change: number, actionType: ActivityLog['actionType'], notes?: string) => {
    const batch = batches.find(b => b.id === batchId);
    if (!batch) return;

    const newQty = Math.max(0, batch.quantity + change);
    const updatedBatch = { ...batch, quantity: newQty, updatedAt: Date.now() };
    await pantryDB.saveBatch(updatedBatch);

    await pantryDB.saveLog({
      id: `log-${Date.now()}`,
      pantryItemId: itemId,
      batchId,
      actionType,
      quantityChanged: change,
      actionDate: Date.now(),
      notes: notes || `Batch was ${actionType}ed`
    });

    // Check for restock need
    const item = items.find(i => i.id === itemId);
    if (item?.isPantryStaple) {
        const itemBatches = batches.filter(b => b.pantryItemId === itemId && !b.isDiscarded);
        const currentTotal = itemBatches.reduce((sum, b) => sum + b.quantity, 0);
        const adjustedQty = currentTotal + change;
        if (adjustedQty <= 0) {
            const existingRestock = restockItems.find(r => r.pantryItemId === itemId && !r.resolved);
            if (!existingRestock) {
                await pantryDB.saveRestock({
                    id: `restock-${Date.now()}`,
                    pantryItemId: itemId,
                    dateAdded: Date.now(),
                    resolved: false
                });
            }
        }
    }

    await refreshData();
  };

  const exportUserData = async () => {
    const data = await pantryDB.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pantry-priority-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importUserData = async (data: any) => {
    await pantryDB.importData(data);
    await refreshData();
  };

  return (
    <PantryContext.Provider value={{
      items, batches, locations, restockItems, logs, loading,
      refreshData, getItemStats, getBatchStatus, addItemWithBatch,
      deleteItem, deleteBatch, updateItem, updateBatch,
      addLocation, deleteLocation,
      updateBatchQuantity, exportUserData, importUserData
    }}>
      {children}
    </PantryContext.Provider>
  );
}

export function usePantry() {
  const context = useContext(PantryContext);
  if (!context) throw new Error('usePantry must be used within PantryProvider');
  return context;
}
