import React, { useState, useMemo } from 'react';
import { usePantry } from '../PantryContext';
import { ChevronLeft, Search, Filter, ArrowUpDown, Package } from 'lucide-react';
import ItemCard from './ItemCard';
import { cn } from '../lib/utils';
import { PantryItem, PantryBatch } from '../types';

interface ListViewProps {
  title: string;
  filterType: 'expired' | 'near-expiry' | 'cook-first' | 'restock' | 'location';
  locationId?: string;
  onBack: () => void;
  onItemClick: (itemId: string, batchId: string) => void;
}

export default function ListView({ title, filterType, locationId, onBack, onItemClick }: ListViewProps) {
  const { items, batches, restockItems, locations } = usePantry();
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'expiry' | 'name' | 'added'>('expiry');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const filteredData = useMemo(() => {
    let result: { item: PantryItem; batch: PantryBatch }[] = [];

    // Unified batch mapping
    batches.forEach(batch => {
        if (batch.isDiscarded) return;
        const item = items.find(i => i.id === batch.pantryItemId);
        if (!item) return;
        result.push({ item, batch });
    });

    // Apply main filter
    if (filterType === 'expired') {
        result = result.filter(r => new Date(r.batch.expiryDate) < new Date());
    } else if (filterType === 'near-expiry') {
        result = result.filter(r => {
            const diff = (new Date(r.batch.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
            return diff >= 0 && diff <= 14;
        });
    } else if (filterType === 'cook-first') {
        result = result.filter(r => r.batch.quantity > 0).sort((a, b) => a.batch.expiryDate - b.batch.expiryDate);
    } else if (filterType === 'restock') {
        const restockIds = restockItems.filter(r => !r.resolved).map(r => r.pantryItemId);
        // Special case: we might not have a "batch" for out of stock items readily identifiable, 
        // but for this view, we want to show items that need restocking.
        // Let's filter items first, then find the latest batch or dummy batch info.
        return items.filter(i => restockIds.includes(i.id)).map(i => {
             const latestBatch = batches.filter(b => b.pantryItemId === i.id).sort((a, b) => b.updatedAt - a.updatedAt)[0];
             return { item: i, batch: latestBatch || { id: 'dummy', pantryItemId: i.id, quantity: 0, unit: 'units', expiryDate: Date.now(), storageLocationId: '', isStillUsableAfterExpiry: false, isDiscarded: false, createdAt: Date.now(), updatedAt: Date.now() } as PantryBatch };
        });
    } else if (filterType === 'location' && locationId) {
        result = result.filter(r => r.batch.storageLocationId === locationId);
    }

    // Apply Search
    if (search) {
        result = result.filter(r => 
            r.item.name.toLowerCase().includes(search.toLowerCase()) || 
            r.item.brand?.toLowerCase().includes(search.toLowerCase()) ||
            r.item.category.toLowerCase().includes(search.toLowerCase())
        );
    }

    // Apply Sorting
    result.sort((a, b) => {
        let valA, valB;
        if (sortBy === 'expiry') { valA = a.batch.expiryDate; valB = b.batch.expiryDate; }
        else if (sortBy === 'name') { valA = a.item.name; valB = b.item.name; }
        else { valA = a.batch.createdAt; valB = b.batch.createdAt; }

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
    });

    return result;
  }, [items, batches, restockItems, filterType, locationId, search, sortBy, sortOrder]);

  return (
    <div className="min-h-screen bg-slate-50 pb-32">
        <header className="sticky top-0 z-[60] bg-white border-b border-slate-100 flex items-center h-16 px-6 gap-4">
            <button onClick={onBack} className="p-2 -ml-2 text-slate-400">
                <ChevronLeft size={24} />
            </button>
            <h1 className="flex-1 font-serif italic font-bold text-lg text-slate-900 truncate">{title}</h1>
            <div className="text-[10px] font-black text-brand-primary bg-brand-primary/5 px-2 py-1 rounded-full uppercase tracking-widest">
                {filteredData.length} Items
            </div>
        </header>

        <div className="p-6 space-y-4">
            <div className="flex gap-2">
                <div className="flex-1 relative">
                    <input 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Filter list..."
                        className="w-full bg-white border border-slate-100 rounded-2xl p-4 pl-12 text-sm outline-none focus:border-brand-primary"
                    />
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                </div>
                <button 
                  onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                  className="w-14 h-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 active:bg-slate-50 transition-colors"
                >
                    <ArrowUpDown size={20} />
                </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {[
                    { id: 'expiry', label: 'By Expiry' },
                    { id: 'name', label: 'A-Z' },
                    { id: 'added', label: 'Recent' }
                ].map(s => (
                    <button 
                        key={s.id}
                        onClick={() => setSortBy(s.id as any)}
                        className={cn(
                            "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap border transition-all",
                            sortBy === s.id ? "bg-slate-900 text-white border-slate-900 shadow-lg" : "bg-white text-slate-400 border-slate-100"
                        )}
                    >
                        {s.label}
                    </button>
                ))}
            </div>

            <div className="space-y-3">
                {filteredData.map(({ item, batch }) => (
                    <ItemCard 
                        key={`${item.id}-${batch.id}`} 
                        item={item} 
                        batch={batch} 
                        onClick={() => onItemClick(item.id, batch.id)}
                    />
                ))}
                {filteredData.length === 0 && (
                    <div className="p-20 text-center opacity-10">
                        <Package size={64} className="mx-auto mb-4" />
                        <p className="font-bold uppercase tracking-widest text-[10px]">Nothing found</p>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
}
