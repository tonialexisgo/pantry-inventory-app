import React from 'react';
import { usePantry } from '../PantryContext';
import { format } from 'date-fns';
import { Minus, Trash2, Package, Search } from 'lucide-react';
import { cn } from '../lib/utils';

export default function HistoryView() {
  const { logs, items } = usePantry();

  return (
    <div className="px-6 space-y-6 pb-32">
        <div className="pt-8 flex justify-between items-end">
            <div>
                <h2 className="text-2xl font-serif font-bold italic text-brand-dark">History</h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Recent Activity</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-white border border-slate-100 flex items-center justify-center text-slate-300">
                <Search size={18} />
            </div>
        </div>

        <div className="space-y-4">
            {logs.length > 0 ? logs.map(log => {
                const item = items.find(i => i.id === log.pantryItemId);
                const isRemoval = log.actionType === 'discarded' || log.quantityChanged < 0;
                
                return (
                    <div key={log.id} className="pantry-card p-4 flex gap-4">
                        <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0",
                            log.actionType === 'added' ? "bg-emerald-50 text-emerald-600" : 
                            log.actionType === 'discarded' ? "bg-rose-50 text-rose-600" : "bg-slate-50 text-slate-500"
                        )}>
                            {log.actionType === 'added' ? <Plus size={20} /> : 
                             log.actionType === 'discarded' ? <Trash2 size={20} /> : <Minus size={20} />}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                                <h4 className="font-bold text-sm text-slate-800 truncate">{item?.name || 'Unknown Item'}</h4>
                                <span className={cn(
                                    "text-[10px] font-black uppercase tracking-wider",
                                    isRemoval ? "text-rose-500" : "text-emerald-500"
                                )}>
                                    {isRemoval ? '' : '+'}{log.quantityChanged}
                                </span>
                            </div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                                {format(log.actionDate, 'MMM d, h:mm a')}
                            </p>
                            {log.notes && (
                                <p className="text-xs text-slate-500 mt-2 bg-slate-50 p-2 rounded-lg italic">
                                    {log.notes}
                                </p>
                            )}
                        </div>
                    </div>
                );
            }) : (
                <div className="p-20 text-center opacity-10">
                    <Clock size={64} className="mx-auto mb-4" />
                    <p className="font-bold uppercase tracking-widest text-[10px]">No logs yet</p>
                </div>
            )}
        </div>
    </div>
  );
}

function Plus({ size }: { size: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
    )
}

function Clock({ size, className }: { size: number, className?: string }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
    )
}
