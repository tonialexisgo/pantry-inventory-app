import React, { useState } from 'react';
import { usePantry } from '../PantryContext';
import { PantryItem, PantryBatch } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { Check, Package, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { UseDialog } from './UseDialog';

interface ItemCardProps {
  key?: string | number;
  item: PantryItem;
  batch: PantryBatch;
  onClick?: () => void;
}

export default function ItemCard({ item, batch, onClick }: ItemCardProps) {
  const { getBatchStatus, locations } = usePantry();
  const [showUseDialog, setShowUseDialog] = useState(false);
  
  const status = getBatchStatus(batch);
  const location = locations.find(l => l.id === batch.storageLocationId);
  const isExpired = status === 'Expired';

  const statusColors = {
    'Fresh': 'bg-emerald-50 text-emerald-600 border-emerald-100',
    'Near Expiry': 'bg-amber-50 text-amber-600 border-amber-100',
    'Expired': 'bg-rose-50 text-rose-600 border-rose-100',
    'Out of Stock': 'bg-slate-50 text-slate-400 border-slate-100'
  };

  const handleUse = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowUseDialog(true);
  };

  return (
    <>
      <div 
          className="pantry-card flex gap-4 p-3 active:scale-[0.98] transition-all cursor-pointer"
          onClick={onClick}
      >
        <div className="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0 flex items-center justify-center relative">
          {item.photoDataUrl ? (
            <img src={item.photoDataUrl} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <Package className="text-slate-300" size={24} />
          )}
          {isExpired && (
              <div className="absolute inset-0 bg-rose-500/10 flex items-center justify-center">
                  <AlertCircle size={20} className="text-rose-600" />
              </div>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-1">
            <span className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border", statusColors[status])}>
              {status}
            </span>
            {item.isPantryStaple && (
              <span className="text-[8px] font-black text-blue-400 uppercase tracking-widest border border-blue-50 px-1.5 rounded">Staple</span>
            )}
          </div>

          <h3 className="font-bold text-slate-800 text-sm truncate leading-tight">{item.name}</h3>
          <p className="text-[10px] text-slate-400 font-bold truncate uppercase tracking-tighter mt-0.5">
              {location?.name || 'Unknown'} • {formatDistanceToNow(batch.expiryDate, { addSuffix: true })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex flex-col items-center justify-center px-2 py-1 bg-slate-50 rounded-lg min-w-[44px]">
              <span className="text-xs font-black text-slate-800">{batch.quantity}</span>
              <span className="text-[8px] font-black uppercase text-slate-400">{batch.unit}</span>
          </div>
          <button 
            onClick={handleUse}
            disabled={batch.quantity <= 0}
            className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center shadow-lg shadow-slate-200 active:scale-90 disabled:opacity-20 transition-all"
          >
            <Check size={18} strokeWidth={4} />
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
    </>
  );
}
