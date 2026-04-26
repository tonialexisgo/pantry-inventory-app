import React, { useState } from 'react';
import { X, Check, Minus, Plus } from 'lucide-react';
import { PantryItem, PantryBatch } from '../types';
import { usePantry } from '../PantryContext';

interface UseDialogProps {
  item: PantryItem;
  batch: PantryBatch;
  onClose: () => void;
}

export function UseDialog({ item, batch, onClose }: UseDialogProps) {
  const { updateBatchQuantity } = usePantry();
  const [amount, setAmount] = useState<number>(0);
  const [useType, setUseType] = useState<'used' | 'discarded'>('used');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (useType === 'discarded') {
        await updateBatchQuantity(batch.id, item.id, -batch.quantity, 'discarded', notes || 'Discarded batch');
    } else {
        if (amount <= 0) return;
        await updateBatchQuantity(batch.id, item.id, -amount, 'used', notes || `Used ${amount} ${batch.unit}`);
    }
    onClose();
  };

  const handleFullUse = () => {
    setAmount(batch.quantity);
  };

  const inputClass = "w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 focus:border-brand-primary outline-none text-center text-2xl font-black transition-all";

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-serif italic font-bold text-slate-900">Manage Stock</h2>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{item.name} • {batch.quantity} {batch.unit} left</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-300 hover:text-slate-900"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="flex gap-2 p-1 bg-slate-50 rounded-2xl border border-slate-100">
            <button 
                type="button"
                onClick={() => setUseType('used')}
                className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${useType === 'used' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400'}`}
            >
                Partial Use
            </button>
            <button 
                type="button"
                onClick={() => setUseType('discarded')}
                className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${useType === 'discarded' ? 'bg-rose-50 text-rose-600 shadow-sm border border-rose-100' : 'text-slate-400'}`}
            >
                Discard All
            </button>
          </div>

          {useType === 'used' && (
            <div className="space-y-4">
                <div className="relative group">
                    <input 
                        type="number" 
                        step="any"
                        min="0"
                        max={batch.quantity}
                        value={amount || ''}
                        onChange={(e) => setAmount(Number(e.target.value))}
                        className={inputClass}
                        placeholder={`0 ${batch.unit}`}
                        autoFocus
                    />
                    <div className="flex items-center justify-between mt-4">
                        <button 
                            type="button"
                            onClick={handleFullUse}
                            className="text-[10px] font-black uppercase tracking-widest text-brand-primary"
                        >
                            Use All ({batch.quantity} {batch.unit})
                        </button>
                    </div>
                </div>
                
                <div className="grid grid-cols-4 gap-2">
                    {[0.25, 0.5, 0.75, 1].map(mult => {
                        const val = Number((batch.quantity * mult).toFixed(2));
                        return (
                            <button 
                                key={mult}
                                type="button"
                                onClick={() => setAmount(val)}
                                className="py-2 px-1 bg-slate-50 rounded-lg text-[10px] font-bold text-slate-500 border border-slate-100 hover:border-brand-primary transition-all"
                            >
                                {mult * 100}%
                            </button>
                        );
                    })}
                </div>
            </div>
          )}

          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Quick Note</label>
            <input 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. For dinner, Spilled..."
                className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 focus:border-brand-primary outline-none text-sm"
            />
          </div>

          <button 
            type="submit" 
            className={`w-full py-5 rounded-2xl font-bold uppercase tracking-widest shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${useType === 'discarded' ? 'bg-rose-600 text-white shadow-rose-200' : 'bg-slate-900 text-white shadow-slate-200'}`}
          >
            {useType === 'discarded' ? 'Confirm Discard' : (amount >= batch.quantity ? 'Finish Batch' : 'Update Stock')}
            <Check size={20} strokeWidth={3} />
          </button>
        </form>
      </div>
    </div>
  );
}
