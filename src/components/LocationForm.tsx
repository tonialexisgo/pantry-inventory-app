import React, { useState } from 'react';
import { X, Save, MapPin } from 'lucide-react';
import { usePantry } from '../PantryContext';
import { StorageLocation } from '../types';

interface LocationFormProps {
  onClose: () => void;
}

export default function LocationForm({ onClose }: LocationFormProps) {
  const { addLocation } = usePantry();
  const [name, setName] = useState('');
  const [type, setType] = useState<StorageLocation['type']>('Dry');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await addLocation({
      id: `loc-${Date.now()}`,
      name: name.trim(),
      type,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
        onClick={onClose}
      />
      <div className="relative w-full max-w-sm bg-white rounded-[2.5rem] shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-widest text-slate-900">Add Location</h2>
          <button onClick={onClose} className="p-2 -mr-2 text-slate-400 hover:text-slate-900">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Location Name</label>
              <div className="relative">
                <input
                  autoFocus
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Garage Fridge"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 pl-12 text-sm outline-none focus:border-brand-primary"
                />
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Storage Type</label>
              <div className="grid grid-cols-2 gap-2">
                {['Dry', 'Fridge', 'Freezer', 'Countertop'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t as any)}
                    className={`py-3 rounded-xl text-xs font-bold border transition-all ${
                      type === t 
                        ? 'bg-slate-900 text-white border-slate-900 shadow-lg' 
                        : 'bg-white text-slate-400 border-slate-100'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-brand-primary text-white h-16 rounded-2xl font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all mt-4"
          >
            <Save size={20} />
            Save Location
          </button>
        </form>
      </div>
    </div>
  );
}
