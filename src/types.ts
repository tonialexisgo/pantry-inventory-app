export interface PantryItem {
  id: string;
  name: string;
  brand?: string;
  category: string;
  barcode?: string;
  photoDataUrl?: string;
  isPantryStaple: boolean;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface PantryBatch {
  id: string;
  pantryItemId: string;
  quantity: number;
  unit: string; // e.g., 'cans', 'lbs', 'pcs'
  packSize?: string;
  purchaseDate?: number;
  expiryDate: number;
  storageLocationId: string;
  isStillUsableAfterExpiry: boolean;
  isDiscarded: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface StorageLocation {
  id: string;
  name: string;
  type: 'Dry' | 'Freezer' | 'Fridge' | 'Other';
  createdAt: number;
  updatedAt: number;
}

export interface ActivityLog {
  id: string;
  pantryItemId: string;
  batchId: string;
  actionType: 'added' | 'used' | 'discarded' | 'edited';
  quantityChanged: number;
  actionDate: number;
  notes?: string;
}

export interface RestockItem {
  id: string;
  pantryItemId: string;
  dateAdded: number;
  resolved: boolean;
  resolvedDate?: number;
}

export type ExpiryStatus = 'Expired' | 'Near Expiry' | 'Fresh' | 'Out of Stock';

export type AppView = 
  | { type: 'home' }
  | { type: 'list' }
  | { type: 'history' }
  | { type: 'settings' }
  | { type: 'item-detail', itemId: string, batchId: string }
  | { type: 'filtered-list', title: string, filter: 'expired' | 'near-expiry' | 'cook-first' | 'restock' | 'location', locationId?: string };
