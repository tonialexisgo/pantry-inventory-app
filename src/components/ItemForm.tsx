import React, { useState } from 'react';
import { usePantry } from '../PantryContext';
import { PantryItem, PantryBatch } from '../types';
import { X, Camera, Plus, Save, Package, Check } from 'lucide-react';
import { cn } from '../lib/utils';

interface ItemFormProps {
  initialData?: { item?: PantryItem; batch?: PantryBatch };
  onClose: () => void;
  scannedData?: any;
  barcode?: string;
}

export default function ItemForm({ initialData, onClose, scannedData, barcode }: ItemFormProps) {
  const { locations, addItemWithBatch } = usePantry();
  
  const [name, setName] = useState(scannedData?.product_name || initialData?.item?.name || '');
  const [brand, setBrand] = useState(scannedData?.brands || initialData?.item?.brand || '');
  const [category, setCategory] = useState(scannedData?.categories_tags?.[0]?.replace('en:', '') || initialData?.item?.category || 'Pantry');
  const [isStaple, setIsStaple] = useState(initialData?.item?.isPantryStaple || false);
  const [notes, setNotes] = useState(initialData?.item?.notes || '');
  const [photo, setPhoto] = useState(scannedData?.image_url || initialData?.item?.photoDataUrl || '');

  const [quantity, setQuantity] = useState(initialData?.batch?.quantity || 1);
  const [unit, setUnit] = useState(initialData?.batch?.unit || 'pcs');
  const [packSize, setPackSize] = useState(initialData?.batch?.packSize || '');
  const [purchaseDate, setPurchaseDate] = useState(
    initialData?.batch?.purchaseDate 
      ? new Date(initialData.batch.purchaseDate).toISOString().split('T')[0] 
      : new Date().toISOString().split('T')[0]
  );
  const [expiry, setExpiry] = useState(
    initialData?.batch?.expiryDate 
      ? new Date(initialData?.batch?.expiryDate).toISOString().split('T')[0] 
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [locationId, setLocationId] = useState(initialData?.batch?.storageLocationId || locations[0]?.id || '');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const itemId = initialData?.item?.id || `item-${Date.now()}`;
    const newItem: PantryItem = {
      ...initialData?.item,
      id: itemId,
      name,
      brand,
      category,
      barcode: barcode || initialData?.item?.barcode,
      photoDataUrl: photo,
      isPantryStaple: isStaple,
      notes,
      createdAt: initialData?.item?.createdAt || Date.now(),
      updatedAt: Date.now()
    };

    const newBatch: PantryBatch = {
      id: initialData?.batch?.id || `batch-${Date.now()}`,
      pantryItemId: itemId,
      quantity,
      unit,
      packSize,
      purchaseDate: purchaseDate ? new Date(purchaseDate).getTime() : undefined,
      expiryDate: new Date(expiry).getTime(),
      storageLocationId: locationId,
      isStillUsableAfterExpiry: initialData?.batch?.isStillUsableAfterExpiry || false,
      isDiscarded: initialData?.batch?.isDiscarded || false,
      createdAt: initialData?.batch?.createdAt || Date.now(),
      updatedAt: Date.now()
    };

    await addItemWithBatch(newItem, newBatch);
    onClose();
  };

  const labelClass = "text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block";
  const inputClass = "w-full p-4 bg-slate-50 rounded-2xl border border-slate-100 focus:border-brand-primary outline-none transition-all text-sm";

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <form 
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] overflow-hidden flex flex-col max-h-[95vh] shadow-2xl"
      >
        <div className="p-6 border-b border-slate-50 flex items-center justify-between sticky top-0 bg-white z-10">
          <h2 className="text-xl font-serif italic text-slate-900 font-bold">{initialData ? 'Edit Item' : 'Add Item'}</h2>
          <button type="button" onClick={onClose} className="p-2 text-slate-300 hover:text-slate-900 transition-colors"><X size={24} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
          {/* Photo Section */}
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="w-32 h-32 rounded-[2rem] bg-slate-50 border-2 border-dashed border-slate-100 flex items-center justify-center overflow-hidden">
                {photo ? (
                  <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <Package className="text-slate-200" size={40} />
                )}
              </div>
              <label className="absolute -bottom-2 -right-2 bg-slate-900 text-white p-3 rounded-full cursor-pointer shadow-xl active:scale-95 transition-all">
                <Camera size={20} />
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>Product Name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Oat Milk" className={inputClass} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Brand</label>
                <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Barista" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
                  <option>Canned Goods</option>
                  <option>Dairy</option>
                  <option>Produce</option>
                  <option>Snacks</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Quantity</label>
                <input type="number" step="any" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Unit</label>
                <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g. Gallon" className={inputClass} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Pack Size</label>
                <input value={packSize} onChange={(e) => setPackSize(e.target.value)} placeholder="e.g. 500ml" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Purchase Date</label>
                <input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} className={inputClass} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Expiry Date</label>
                <input type="date" required value={expiry} onChange={(e) => setExpiry(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Location</label>
                <select value={locationId} onChange={(e) => setLocationId(e.target.value)} className={inputClass}>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div 
                className={cn(
                    "flex items-center gap-4 p-5 rounded-2xl cursor-pointer transition-all border",
                    isStaple ? "bg-emerald-50 border-emerald-100" : "bg-slate-50 border-slate-100"
                )}
                onClick={() => setIsStaple(!isStaple)}
            >
                <div className={cn(
                    "w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-all",
                    isStaple ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-slate-200"
                )}>
                    {isStaple && <Check size={14} strokeWidth={4} />}
                </div>
                <div className="flex-1">
                    <p className="font-bold text-slate-800 text-sm">Pantry Staple</p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Alert me when out of stock</p>
                </div>
            </div>

            <div>
              <label className={labelClass}>Notes</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional details..." className={cn(inputClass, "min-h-[100px] resize-none")} />
            </div>
          </div>
        </div>

        <div className="p-6 bg-slate-50">
          <button type="submit" className="pantry-btn-primary w-full py-4 text-base shadow-lg shadow-slate-200">
            <Save size={20} strokeWidth={2.5} />
            {initialData ? 'Update Item' : 'Add to Pantry'}
          </button>
        </div>
      </form>
    </div>
  );
}
