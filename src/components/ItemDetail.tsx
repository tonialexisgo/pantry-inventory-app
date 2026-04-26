import React from 'react';
import { usePantry } from '../PantryContext';
import { ChevronLeft, Calendar, MapPin, Package, Clock, History, AlertCircle, Trash2, Edit, Tag, Plus } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { cn } from '../lib/utils';
import { UseDialog } from './UseDialog';
import { PantryItem, PantryBatch } from '../types';

interface ItemDetailProps {
  itemId: string;
  batchId: string;
  onBack: () => void;
  onAddBatch: (item: PantryItem) => void;
  onEdit: (item: PantryItem, batch: PantryBatch) => void;
}

export default function ItemDetail({ itemId, batchId, onBack, onAddBatch, onEdit }: ItemDetailProps) {
  const { items, batches, locations, logs, getBatchStatus, deleteBatch } = usePantry();
  const [showUseDialog, setShowUseDialog] = React.useState(false);

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this batch?')) {
        await deleteBatch(batchId);
        onBack();
    }
  };

  const item = items.find(i => i.id === itemId);
  const batch = batches.find(b => b.id === batchId);
  const location = locations.find(l => l.id === batch?.storageLocationId);
  const itemLogs = logs.filter(l => l.pantryItemId === itemId && l.batchId === batchId);

  if (!item || !batch) return null;

  const status = getBatchStatus(batch);
  const statusColors = {
    'Fresh': 'bg-emerald-50 text-emerald-600 border-emerald-100',
    'Near Expiry': 'bg-amber-50 text-amber-600 border-amber-100',
    'Expired': 'bg-rose-50 text-rose-600 border-rose-100',
    'Out of Stock': 'bg-slate-50 text-slate-400 border-slate-100'
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-32">
      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4 flex items-center justify-between">
        <button onClick={onBack} className="p-2 -ml-2 text-slate-400 hover:text-slate-900 transition-colors">
          <ChevronLeft size={24} />
        </button>
        <h2 className="text-sm font-black uppercase tracking-widest text-slate-900">Item Detail</h2>
        <div className="flex gap-1">
            <button 
                onClick={() => onEdit(item, batch)}
                className="p-2 text-slate-400 hover:text-brand-primary"
            >
               <Edit size={20} />
            </button>
            <button 
                onClick={handleDelete}
                className="p-2 text-slate-400 hover:text-rose-500"
            >
               <Trash2 size={20} />
            </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Main Card */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 space-y-6">
            <div className="flex justify-center">
                <div className="w-32 h-32 rounded-3xl bg-slate-50 overflow-hidden flex items-center justify-center border border-slate-100">
                    {item.photoDataUrl ? (
                        <img src={item.photoDataUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                        <Package size={48} className="text-slate-200" />
                    )}
                </div>
            </div>

            <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-2">
                    <span className={cn("text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border", statusColors[status])}>
                        {status}
                    </span>
                    {item.isPantryStaple && (
                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest border border-blue-50 px-2 py-1 rounded-full bg-blue-50">Staple</span>
                    )}
                </div>
                <h1 className="text-2xl font-serif italic font-bold text-slate-900">{item.name}</h1>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{item.brand || 'No Brand'}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                <div className="space-y-1">
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Quantity</p>
                    <p className="text-xl font-black text-slate-900">{batch.quantity} <span className="text-xs text-slate-400 uppercase">{batch.unit}</span></p>
                </div>
                <div className="space-y-1">
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Location</p>
                    <div className="flex items-center gap-1 text-slate-900 font-bold text-sm">
                        <MapPin size={14} className="text-brand-primary" />
                        {location?.name || 'Unknown'}
                    </div>
                </div>
            </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 gap-4">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500">
                    <Calendar size={20} />
                </div>
                <div>
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Expiry Date</p>
                    <p className="text-sm font-bold text-slate-900">{format(batch.expiryDate, 'MMMM d, yyyy')}</p>
                    <p className="text-[10px] font-bold text-amber-600">{formatDistanceToNow(batch.expiryDate, { addSuffix: true })}</p>
                </div>
            </div>

            {item.category && (
                <div className="bg-white rounded-3xl p-6 border border-slate-100 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                        <Tag size={20} />
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Category</p>
                        <p className="text-sm font-bold text-slate-900">{item.category}</p>
                    </div>
                </div>
            )}
            
            {batch.packSize && (
                <div className="bg-white rounded-3xl p-6 border border-slate-100 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                        <Package size={20} />
                    </div>
                    <div>
                        <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Pack Size</p>
                        <p className="text-sm font-bold text-slate-900">{batch.packSize}</p>
                    </div>
                </div>
            )}
        </div>

        {/* History Section */}
        <section className="space-y-4">
            <div className="flex items-center gap-2">
                <History size={16} className="text-slate-400" />
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Activity History</h3>
            </div>
            <div className="space-y-2">
                {itemLogs.length > 0 ? itemLogs.map(log => (
                    <div key={log.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                        <div>
                            <p className="text-xs font-bold text-slate-700 capitalize">{log.actionType} {Math.abs(log.quantityChanged)} {batch.unit}</p>
                            <p className="text-[10px] text-slate-400">{format(log.actionDate, 'MMM d, h:mm a')}</p>
                        </div>
                        {log.notes && <p className="text-[10px] italic text-slate-400 max-w-[40%] text-right truncate">{log.notes}</p>}
                    </div>
                )) : (
                    <div className="bg-slate-100/50 rounded-2xl p-6 text-center text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                        No activity recorded
                    </div>
                )}
            </div>
        </section>

        {/* Actions */}
        <div className="fixed bottom-24 left-6 right-6 max-w-sm mx-auto flex gap-3">
            <button 
               onClick={() => setShowUseDialog(true)}
               className="flex-1 bg-slate-900 text-white h-16 rounded-2xl font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
               Use
            </button>
            <button 
               onClick={() => onAddBatch(item)}
               className="w-16 h-16 bg-white border border-slate-100 rounded-2xl flex items-center justify-center text-brand-primary shadow-lg active:scale-95 transition-all"
               title="Add New Batch"
            >
               <Plus size={24} />
            </button>
        </div>
      </div>

      {showUseDialog && (
          <UseDialog 
            item={item} 
            batch={batch} 
            onClose={() => setShowUseDialog(false)} 
          />
      )}
    </div>
  );
}
