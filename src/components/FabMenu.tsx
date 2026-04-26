import React from 'react';
import { X, Camera, Edit3, PackagePlus, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FabMenuProps {
  onClose: () => void;
  onSelectAction: (action: 'manual' | 'scan' | 'existing') => void;
}

export default function FabMenu({ onClose, onSelectAction }: FabMenuProps) {
  const actions = [
    { id: 'scan', label: 'Scan Barcode', icon: Camera, color: 'bg-indigo-500', text: 'text-indigo-500' },
    { id: 'manual', label: 'Manual Entry', icon: Edit3, color: 'bg-emerald-500', text: 'text-emerald-500' },
    { id: 'existing', label: 'Add Batch to Existing', icon: PackagePlus, color: 'bg-amber-500', text: 'text-amber-500' },
  ];

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center px-4 pb-24">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
      />
      
      <div className="relative w-full max-w-sm space-y-3">
        <div className="bg-white rounded-[2.5rem] p-4 shadow-2xl space-y-2">
            {actions.map((action, i) => (
                <motion.button
                    key={action.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => {
                        onSelectAction(action.id as any);
                        onClose();
                    }}
                    className="w-full p-4 flex items-center gap-4 rounded-2xl hover:bg-slate-50 transition-colors group"
                >
                    <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center text-white shadow-lg group-active:scale-90 transition-transform`}>
                        <action.icon size={22} />
                    </div>
                    <span className="font-bold text-slate-700 text-sm">{action.label}</span>
                </motion.button>
            ))}
        </div>
        
        <button 
            onClick={onClose}
            className="w-16 h-16 bg-white rounded-full mx-auto flex items-center justify-center shadow-xl border border-slate-50 active:scale-90 transition-all"
        >
            <X size={24} className="text-slate-400" />
        </button>
      </div>
    </div>
  );
}
