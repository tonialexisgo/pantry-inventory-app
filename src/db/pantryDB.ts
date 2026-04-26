import { openDB, IDBPDatabase } from 'idb';
import { PantryItem, PantryBatch, StorageLocation, ActivityLog, RestockItem } from '../types';

const DB_NAME = 'PantryPriorityDB';
const DB_VERSION = 1;

export async function initDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('items')) {
        db.createObjectStore('items', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('batches')) {
        const batchStore = db.createObjectStore('batches', { keyPath: 'id' });
        batchStore.createIndex('by-item', 'pantryItemId');
      }
      if (!db.objectStoreNames.contains('locations')) {
        db.createObjectStore('locations', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('logs')) {
        db.createObjectStore('logs', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('restock')) {
        db.createObjectStore('restock', { keyPath: 'id' });
      }
    },
  });
}

export class PantryDB {
  private dbPromise: Promise<IDBPDatabase>;

  constructor() {
    this.dbPromise = initDB();
  }

  // Items
  async getItems(): Promise<PantryItem[]> {
    const db = await this.dbPromise;
    return db.getAll('items');
  }
  async saveItem(item: PantryItem) {
    const db = await this.dbPromise;
    await db.put('items', item);
  }
  async deleteItem(id: string) {
    const db = await this.dbPromise;
    await db.delete('items', id);
    // Also delete batches associated with this item
    const batches = await this.getBatchesByItem(id);
    for (const b of batches) {
      await this.deleteBatch(b.id);
    }
  }

  // Batches
  async getBatches(): Promise<PantryBatch[]> {
    const db = await this.dbPromise;
    return db.getAll('batches');
  }
  async getBatchesByItem(itemId: string): Promise<PantryBatch[]> {
    const db = await this.dbPromise;
    return db.getAllFromIndex('batches', 'by-item', itemId);
  }
  async saveBatch(batch: PantryBatch) {
    const db = await this.dbPromise;
    await db.put('batches', batch);
  }
  async deleteBatch(id: string) {
    const db = await this.dbPromise;
    await db.delete('batches', id);
  }

  // Locations
  async getLocations(): Promise<StorageLocation[]> {
    const db = await this.dbPromise;
    const locations = await db.getAll('locations');
    if (locations.length === 0) {
      // Seed default locations
      const defaults: StorageLocation[] = [
        { id: 'loc-1', name: 'Dry Pantry', type: 'Dry', createdAt: Date.now(), updatedAt: Date.now() },
        { id: 'loc-2', name: 'Chest Freezer', type: 'Freezer', createdAt: Date.now(), updatedAt: Date.now() },
        { id: 'loc-3', name: 'Fridge 1', type: 'Fridge', createdAt: Date.now(), updatedAt: Date.now() },
        { id: 'loc-4', name: 'Fridge 2', type: 'Fridge', createdAt: Date.now(), updatedAt: Date.now() },
      ];
      for (const loc of defaults) await db.put('locations', loc);
      return defaults;
    }
    return locations;
  }
  async saveLocation(loc: StorageLocation) {
    const db = await this.dbPromise;
    await db.put('locations', loc);
  }
  async deleteLocation(id: string) {
    const db = await this.dbPromise;
    await db.delete('locations', id);
  }

  // Logs
  async getLogs(): Promise<ActivityLog[]> {
    const db = await this.dbPromise;
    return db.getAll('logs');
  }
  async saveLog(log: ActivityLog) {
    const db = await this.dbPromise;
    await db.put('logs', log);
  }

  // Restock
  async getRestockItems(): Promise<RestockItem[]> {
    const db = await this.dbPromise;
    return db.getAll('restock');
  }
  async saveRestock(item: RestockItem) {
    const db = await this.dbPromise;
    await db.put('restock', item);
  }

  // Full Data Export/Import
  async exportData() {
    const db = await this.dbPromise;
    return {
      items: await db.getAll('items'),
      batches: await db.getAll('batches'),
      locations: await db.getAll('locations'),
      logs: await db.getAll('logs'),
      restock: await db.getAll('restock'),
    };
  }

  async importData(data: any) {
    const db = await this.dbPromise;
    const tx = db.transaction(['items', 'batches', 'locations', 'logs', 'restock'], 'readwrite');
    if (data.items) for (const item of data.items) await tx.objectStore('items').put(item);
    if (data.batches) for (const batch of data.batches) await tx.objectStore('batches').put(batch);
    if (data.locations) for (const loc of data.locations) await tx.objectStore('locations').put(loc);
    if (data.logs) for (const log of data.logs) await tx.objectStore('logs').put(log);
    if (data.restock) for (const r of data.restock) await tx.objectStore('restock').put(r);
    await tx.done;
  }

  async clearAll() {
    const db = await this.dbPromise;
    const tx = db.transaction(['items', 'batches', 'locations', 'logs', 'restock'], 'readwrite');
    await tx.objectStore('items').clear();
    await tx.objectStore('batches').clear();
    await tx.objectStore('locations').clear();
    await tx.objectStore('logs').clear();
    await tx.objectStore('restock').clear();
    await tx.done;
  }

  async seedSampleData() {
    const db = await this.dbPromise;
    const items = await db.getAll('items');
    if (items.length > 0) return;

    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;

    const sampleItems: PantryItem[] = [
      { id: 'item-1', name: 'Oat Milk', brand: 'Oatly', category: 'Dairy', isPantryStaple: true, createdAt: now, updatedAt: now },
      { id: 'item-2', name: 'Organic Spinach', brand: 'Earthbound', category: 'Produce', isPantryStaple: false, createdAt: now, updatedAt: now },
      { id: 'item-3', name: 'Basmati Rice', brand: 'Tilda', category: 'Grains/Pasta', isPantryStaple: true, createdAt: now, updatedAt: now },
      { id: 'item-4', name: 'Frozen Margherita Pizza', brand: 'Amy\'s', category: 'Freeze', isPantryStaple: false, createdAt: now, updatedAt: now },
      { id: 'item-5', name: 'Greek Yogurt', brand: 'Chobani', category: 'Dairy', isPantryStaple: false, createdAt: now, updatedAt: now },
      { id: 'item-6', name: 'Kombucha', brand: 'GT\'s', category: 'Beverages', isPantryStaple: false, createdAt: now, updatedAt: now },
    ];

    const sampleBatches: PantryBatch[] = [
      // Expiring soon
      { id: 'batch-1', pantryItemId: 'item-1', quantity: 0.5, unit: 'Gallon', expiryDate: now + (3 * day), storageLocationId: 'loc-3', isStillUsableAfterExpiry: false, isDiscarded: false, createdAt: now, updatedAt: now },
      // Expired but still usable
      { id: 'batch-2', pantryItemId: 'item-2', quantity: 1, unit: 'Box', expiryDate: now - (2 * day), storageLocationId: 'loc-3', isStillUsableAfterExpiry: true, isDiscarded: false, createdAt: now, updatedAt: now },
      // Multi-batch item
      { id: 'batch-3', pantryItemId: 'item-5', quantity: 2, unit: 'Cups', expiryDate: now + (1 * day), storageLocationId: 'loc-3', isStillUsableAfterExpiry: false, isDiscarded: false, createdAt: now, updatedAt: now },
      { id: 'batch-4', pantryItemId: 'item-5', quantity: 4, unit: 'Cups', expiryDate: now + (15 * day), storageLocationId: 'loc-3', isStillUsableAfterExpiry: false, isDiscarded: false, createdAt: now, updatedAt: now },
      // Freezer item
      { id: 'batch-5', pantryItemId: 'item-4', quantity: 2, unit: 'Pizzas', expiryDate: now + (90 * day), storageLocationId: 'loc-2', isStillUsableAfterExpiry: false, isDiscarded: false, createdAt: now, updatedAt: now },
      // Out of stock staple
      { id: 'batch-6', pantryItemId: 'item-3', quantity: 0, unit: 'lbs', expiryDate: now + (365 * day), storageLocationId: 'loc-1', isStillUsableAfterExpiry: false, isDiscarded: false, createdAt: now, updatedAt: now },
      // Fridge 2 item
      { id: 'batch-7', pantryItemId: 'item-6', quantity: 3, unit: 'Bottles', expiryDate: now + (30 * day), storageLocationId: 'loc-4', isStillUsableAfterExpiry: false, isDiscarded: false, createdAt: now, updatedAt: now },
    ];

    const sampleRestock: RestockItem[] = [
        { id: 'restock-1', pantryItemId: 'item-3', dateAdded: now, resolved: false }
    ];

    const tx = db.transaction(['items', 'batches', 'restock'], 'readwrite');
    for (const item of sampleItems) await tx.objectStore('items').put(item);
    for (const batch of sampleBatches) await tx.objectStore('batches').put(batch);
    for (const r of sampleRestock) await tx.objectStore('restock').put(r);
    await tx.done;
  }
}

export const pantryDB = new PantryDB();
