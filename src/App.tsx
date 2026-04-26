/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { PantryProvider, usePantry } from './PantryContext';
import { Home, List, Scan, Settings, Plus, Package, Clock, AlertTriangle, ShoppingCart, ChevronRight, History, Trash2, Download, Upload, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import BarcodeScanner from './components/BarcodeScanner';
import ItemForm from './components/ItemForm';
import ItemCard from './components/ItemCard';
import HistoryView from './components/HistoryView';
import ItemDetail from './components/ItemDetail';
import ListView from './components/ListView';
import FabMenu from './components/FabMenu';
import LocationForm from './components/LocationForm';
import { AppView, PantryItem, PantryBatch } from './types';
import { cn } from './lib/utils';

function Dashboard({ onNavigate }: { onNavigate: (view: AppView) => void }) {
  const { items, batches, getItemStats, restockItems, locations } = usePantry();

  const activeBatches = batches.filter(b => !b.isDiscarded && b.quantity > 0);
  const expiredCount = activeBatches.filter(b => new Date(b.expiryDate) < new Date()).length;
  const nearExpiryCount = activeBatches.filter(b => {
    const diff = (new Date(b.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 14;
  }).length;
  const restockNeeded = restockItems.filter(r => !r.resolved).length;

  const cookTheseFirst = [...activeBatches]
    .sort((a, b) => a.expiryDate - b.expiryDate)
    .slice(0, 5);

  return (
    <div className="space-y-6 pb-32">
      {/* Header */}
      <header className="px-6 pt-8 pb-2 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-serif italic text-brand-dark">Pantry Priority</h1>
          <p className="text-xs text-slate-400 font-medium tracking-tight">Personal Fridge Management</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
          <Package size={20} />
        </div>
      </header>

      {/* Stats Grid */}
      <div className="px-6 grid grid-cols-2 gap-3">
        <button 
            onClick={() => onNavigate({ type: 'filtered-list', title: 'Expired Items', filter: 'expired' })}
            className="bg-rose-50 p-5 rounded-3xl border border-rose-100 text-left active:scale-[0.98] transition-transform"
        >
          <span className="text-3xl font-black text-rose-600 leading-none">{expiredCount}</span>
          <p className="text-[10px] uppercase tracking-wider font-bold text-rose-500 mt-2">Expired Items</p>
        </button>
        <button 
            onClick={() => onNavigate({ type: 'filtered-list', title: 'Expiring Soon', filter: 'near-expiry' })}
            className="bg-amber-50 p-5 rounded-3xl border border-amber-100 text-left active:scale-[0.98] transition-transform"
        >
          <span className="text-3xl font-black text-amber-600 leading-none">{nearExpiryCount}</span>
          <p className="text-[10px] uppercase tracking-wider font-bold text-amber-500 mt-2">Expiring Soon</p>
        </button>
      </div>

      {/* Cook These First (Horizontal Scroll) */}
      <section className="px-6">
        <button 
            onClick={() => onNavigate({ type: 'filtered-list', title: 'Action Required', filter: 'cook-first' })}
            className="flex justify-between items-center mb-4 w-full group"
        >
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Cook These First</h2>
          <span className="text-xs text-brand-primary font-bold group-hover:underline">View All</span>
        </button>
        
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-6 px-6">
          {cookTheseFirst.length > 0 ? cookTheseFirst.map(batch => {
            const item = items.find(i => i.id === batch.pantryItemId);
            if (!item) return null;
            return (
              <div key={batch.id} className="w-48 flex-shrink-0">
                <ItemCard 
                    item={item} 
                    batch={batch} 
                    onClick={() => onNavigate({ type: 'item-detail', itemId: item.id, batchId: batch.id })} 
                />
              </div>
            );
          }) : (
            <div className="w-full p-12 text-center bg-slate-50 rounded-3xl border border-slate-100 text-slate-300 font-bold uppercase tracking-widest text-[10px]">
              No urgent items
            </div>
          )}
        </div>
      </section>

      {/* Locations Summary */}
      <section className="px-6 mt-4">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Storage Locations</h2>
          <div className="grid grid-cols-2 gap-3">
              {locations.map(loc => {
                  const locBatches = activeBatches.filter(b => b.storageLocationId === loc.id);
                  return (
                      <button 
                        key={loc.id}
                        onClick={() => onNavigate({ type: 'filtered-list', title: loc.name, filter: 'location', locationId: loc.id })}
                        className="bg-white p-4 rounded-2xl border border-slate-100 text-left active:bg-slate-50 transition-colors shadow-sm"
                      >
                          <p className="text-sm font-bold text-slate-800">{loc.name}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{locBatches.length} items</p>
                      </button>
                  );
              })}
          </div>
      </section>
    </div>
  );
}

function Inventory({ onNavigate }: { onNavigate: (view: AppView) => void }) {
    const { items, batches, getItemStats, locations } = usePantry();
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<{ status: string; locationId: string }>({ status: 'all', locationId: 'all' });
    const [sortBy, setSortBy] = useState<'expiry' | 'name'>('expiry');

    const filteredBatches = useMemo(() => {
        let result: { item: PantryItem; batch: PantryBatch }[] = [];
        batches.forEach(b => {
            if (b.isDiscarded || b.quantity <= 0) return;
            const item = items.find(i => i.id === b.pantryItemId);
            if (!item) return;
            result.push({ item, batch: b });
        });

        // Search
        if (search) {
            result = result.filter(r => 
                r.item.name.toLowerCase().includes(search.toLowerCase()) || 
                r.item.brand?.toLowerCase().includes(search.toLowerCase())
            );
        }

        // Status Filter
        if (filter.status !== 'all') {
            result = result.filter(r => {
                const stats = getItemStats(r.item.id);
                if (filter.status === 'staple') return r.item.isPantryStaple;
                return stats.status.toLowerCase() === filter.status;
            });
        }

        // Location Filter
        if (filter.locationId !== 'all') {
            result = result.filter(r => r.batch.storageLocationId === filter.locationId);
        }

        // Sort
        result.sort((a, b) => {
            if (sortBy === 'expiry') return a.batch.expiryDate - b.batch.expiryDate;
            return a.item.name.localeCompare(b.item.name);
        });

        return result;
    }, [items, batches, search, filter, sortBy]);

    return (
        <div className="px-6 space-y-6 pb-32">
            <div className="pt-8">
                <h2 className="text-2xl font-serif font-bold italic text-brand-dark mb-4">Stock</h2>
                <div className="flex gap-2">
                    <div className="flex-1 relative">
                        <input 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search stock..."
                            className="w-full p-4 pl-12 bg-white rounded-2xl shadow-sm border border-slate-100 outline-none focus:border-brand-primary text-sm"
                        />
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    </div>
                </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {['all', 'staple', 'fresh', 'expired'].map(f => (
                    <button 
                        key={f}
                        onClick={() => setFilter(prev => ({ ...prev, status: f }))}
                        className={cn(
                            "px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all",
                            filter.status === f ? "bg-slate-900 text-white shadow-lg" : "bg-white text-slate-400 border border-slate-100"
                        )}
                    >
                        {f}
                    </button>
                ))}
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <button 
                    onClick={() => setFilter(prev => ({ ...prev, locationId: 'all' }))}
                    className={cn(
                        "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border",
                        filter.locationId === 'all' ? "bg-brand-primary text-white border-brand-primary" : "bg-white text-slate-400 border-slate-100"
                    )}
                >
                    All Locations
                </button>
                {locations.map(loc => (
                    <button 
                        key={loc.id}
                        onClick={() => setFilter(prev => ({ ...prev, locationId: loc.id }))}
                        className={cn(
                            "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border whitespace-nowrap",
                            filter.locationId === loc.id ? "bg-brand-primary text-white border-brand-primary" : "bg-white text-slate-400 border-slate-100"
                        )}
                    >
                        {loc.name}
                    </button>
                ))}
            </div>

            <div className="space-y-3">
                {filteredBatches.map(({ item, batch }) => (
                    <ItemCard 
                        key={batch.id} 
                        item={item} 
                        batch={batch} 
                        onClick={() => onNavigate({ type: 'item-detail', itemId: item.id, batchId: batch.id })}
                    />
                ))}
                {filteredBatches.length === 0 && (
                     <div className="p-12 text-center opacity-10">
                        <Package size={64} className="mx-auto mb-4" />
                        <p className="font-bold">No results</p>
                    </div>
                )}
            </div>
        </div>
    );
}

function SettingsView({ onNavigate }: { onNavigate: (view: AppView) => void }) {
    const { exportUserData, importUserData, locations, batches, deleteLocation } = usePantry();
    const [showLocationForm, setShowLocationForm] = useState(false);
    
    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = async (ev) => {
                try {
                    const data = JSON.parse(ev.target?.result as string);
                    await importUserData(data);
                    alert('Data imported successfully!');
                } catch (err) {
                    alert('Invalid backup file');
                }
            };
            reader.readAsText(file);
        }
    };

    return (
        <div className="px-6 space-y-8 pt-8 pb-32">
            <h2 className="text-2xl font-serif font-bold italic text-brand-dark">Prefs</h2>
            
            <section className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Data Management</h3>
                <div className="space-y-3">
                    <button onClick={exportUserData} className="pantry-card w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
                                <Download size={20} />
                            </div>
                            <span className="font-bold text-sm">Export Library</span>
                        </div>
                        <ChevronRight size={18} className="text-slate-300" />
                    </button>
                    <label className="pantry-card w-full p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
                                <Upload size={20} />
                            </div>
                            <span className="font-bold text-sm">Import Backup</span>
                        </div>
                        <input type="file" className="hidden" accept=".json" onChange={handleImport} />
                        <ChevronRight size={18} className="text-slate-300" />
                    </label>
                </div>
            </section>

            <section className="space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Storage Locations</h3>
                    <button 
                        onClick={() => setShowLocationForm(true)}
                        className="text-[10px] font-black uppercase tracking-widest text-brand-primary flex items-center gap-1"
                    >
                        <Plus size={12} />
                        Add New
                    </button>
                </div>
                <div className="space-y-3">
                   {locations.map(loc => {
                       const count = batches.filter(b => b.storageLocationId === loc.id && !b.isDiscarded && b.quantity > 0).length;
                       return (
                            <div 
                                key={loc.id} 
                                className="pantry-card w-full p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group"
                            >
                                <button 
                                    onClick={() => onNavigate({ type: 'filtered-list', title: loc.name, filter: 'location', locationId: loc.id })}
                                    className="flex flex-col text-left flex-1"
                                >
                                    <span className="font-bold text-sm text-slate-800">{loc.name}</span>
                                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{loc.type} • {count} items</span>
                                </button>
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => {
                                            if (count > 0) {
                                                alert("Cannot delete location with items in it.");
                                                return;
                                            }
                                            if (confirm(`Delete ${loc.name}?`)) deleteLocation(loc.id);
                                        }}
                                        className="p-2 text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <ChevronRight size={18} className="text-slate-300" />
                                </div>
                            </div>
                       );
                   })}
                </div>
            </section>

            {showLocationForm && <LocationForm onClose={() => setShowLocationForm(false)} />}

            <div className="p-8 text-center text-[10px] text-slate-300 font-bold uppercase tracking-[0.2em] pt-12">
                <p>Pantry Priority • Offline Only</p>
            </div>
        </div>
    );
}

function MainApp() {
  const [viewStack, setViewStack] = useState<AppView[]>([{ type: 'home' }]);
  const [showScanner, setShowScanner] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showFabMenu, setShowFabMenu] = useState(false);
  const [scannedData, setScannedData] = useState<{barcode: string, data?: any} | null>(null);
  const [initialFormData, setInitialFormData] = useState<{item?: PantryItem, batch?: PantryBatch} | undefined>(undefined);

  const currentView = viewStack[viewStack.length - 1];

  const pushView = (view: AppView) => {
    setViewStack(prev => [...prev, view]);
  };

  const popView = () => {
    if (viewStack.length > 1) {
        setViewStack(prev => prev.slice(0, -1));
    }
  };

  const setTab = (type: 'home' | 'list' | 'history' | 'settings') => {
      setViewStack([{ type }]);
  };

  const handleScan = (barcode: string, data?: any) => {
    setScannedData({ barcode, data });
    setInitialFormData(undefined);
    setShowScanner(false);
    setShowForm(true);
  };

  const handleFabAction = (action: 'manual' | 'scan' | 'existing') => {
      if (action === 'scan') setShowScanner(true);
      if (action === 'manual') {
          setScannedData(null);
          setInitialFormData(undefined);
          setShowForm(true);
      }
      if (action === 'existing') {
          setTab('list');
      }
  };

  const handleAddBatch = (item: PantryItem) => {
      setInitialFormData({ item });
      setScannedData(null);
      setShowForm(true);
  };

  const handleEdit = (item: PantryItem, batch: PantryBatch) => {
      setInitialFormData({ item, batch });
      setScannedData(null);
      setShowForm(true);
  };

  return (
    <div className="min-h-screen bg-brand-bg max-w-lg mx-auto relative shadow-2xl selection:bg-brand-primary selection:text-white overflow-x-hidden">
      <AnimatePresence mode="popLayout">
        <motion.div
            key={JSON.stringify(currentView)}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-full"
        >
            {currentView.type === 'home' && <Dashboard onNavigate={pushView} />}
            {currentView.type === 'list' && <Inventory onNavigate={pushView} />}
            {currentView.type === 'history' && <HistoryView />}
            {currentView.type === 'settings' && <SettingsView onNavigate={pushView} />}
            
            {currentView.type === 'item-detail' && (
                <ItemDetail 
                    itemId={currentView.itemId} 
                    batchId={currentView.batchId} 
                    onBack={popView} 
                    onAddBatch={handleAddBatch}
                    onEdit={handleEdit}
                />
            )}

            {currentView.type === 'filtered-list' && (
                <ListView 
                    title={currentView.title} 
                    filterType={currentView.filter} 
                    locationId={currentView.locationId}
                    onBack={popView}
                    onItemClick={(iid, bid) => pushView({ type: 'item-detail', itemId: iid, batchId: bid })}
                />
            )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation & FAB */}
      <div className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto z-40">
        <div className="absolute -top-16 left-1/2 -translate-x-1/2">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl border border-slate-50">
                <button 
                    onClick={() => setShowFabMenu(true)}
                    className="w-14 h-14 bg-brand-primary rounded-full flex items-center justify-center text-white shadow-lg active:scale-90 transition-all border-4 border-white"
                >
                    <Plus size={32} strokeWidth={2.5} />
                </button>
            </div>
        </div>

        <nav className="bg-white border-t border-slate-100 flex items-center justify-around px-4 pt-4 pb-8 h-24 shadow-[0_-10px_40px_rgba(0,0,0,0.03)]">
          <button onClick={() => setTab('home')} className={cn("nav-item flex flex-col items-center gap-1.5", currentView.type === 'home' && "text-brand-primary")}>
            <Home size={22} fill={currentView.type === 'home' ? 'currentColor' : 'none'} />
            <span>Home</span>
          </button>
          
          <div className="w-12 h-12" />
          
          <button onClick={() => setTab('list')} className={cn("nav-item flex flex-col items-center gap-1.5", currentView.type === 'list' && "text-brand-primary")}>
            <List size={22} fill={currentView.type === 'list' ? 'currentColor' : 'none'} />
            <span>Items</span>
          </button>

          <button onClick={() => setTab('history')} className={cn("nav-item flex flex-col items-center gap-1.5", currentView.type === 'history' && "text-brand-primary")}>
            <Clock size={22} fill={currentView.type === 'history' ? 'currentColor' : 'none'} />
            <span>History</span>
          </button>
          
          <button onClick={() => setTab('settings')} className={cn("nav-item flex flex-col items-center gap-1.5", currentView.type === 'settings' && "text-brand-primary")}>
            <Settings size={22} fill={currentView.type === 'settings' ? 'currentColor' : 'none'} />
            <span className="whitespace-nowrap">Prefs</span>
          </button>
        </nav>
      </div>

      {/* Modals */}
      {showFabMenu && (
          <FabMenu 
              onClose={() => setShowFabMenu(false)} 
              onSelectAction={handleFabAction} 
          />
      )}
      {showScanner && <BarcodeScanner onScan={handleScan} onClose={() => setShowScanner(false)} />}
      {showForm && (
        <ItemForm 
            onClose={() => setShowForm(false)} 
            initialData={initialFormData}
            scannedData={scannedData?.data}
            barcode={scannedData?.barcode}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <PantryProvider>
      <MainApp />
    </PantryProvider>
  );
}
