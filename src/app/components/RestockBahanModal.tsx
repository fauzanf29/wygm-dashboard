"use client";
import React, { useState } from 'react';

export default function RestockBahanModal({ isOpen, onClose, inventoryBahan, userNamaRP, selectedWeek, refreshData }: any) {
  const [cart, setCart] = useState([{ item: '', customName: '', qty: 1, hargaSatuan: 0 }]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const updateCart = (index: number, field: string, value: any) => {
    const newCart = [...cart];
    (newCart[index] as any)[field] = value;
    
    // Kalau pilih item yang udah ada, otomatis isi harga modal terakhirnya
    if (field === 'item' && value !== 'BARU') {
      const found = inventoryBahan.find((i: any) => i.name === value);
      if (found) newCart[index].hargaSatuan = found.hargaModal || 0;
    }
    setCart(newCart);
  };

  const removeRow = (index: number) => setCart(cart.filter((_, i) => i !== index));
  const addRow = () => setCart([...cart, { item: '', customName: '', qty: 1, hargaSatuan: 0 }]);

  const handleSubmit = async () => {
    // Filter dan rapikan data
    const finalItems = cart.filter(c => c.item !== '').map(c => ({
      item: c.item === 'BARU' ? c.customName : c.item,
      qty: c.qty,
      hargaSatuan: c.hargaSatuan
    }));

    if (finalItems.length === 0) return alert("Keranjang kosong!");
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/management/bahan-baku', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'RESTOCK', items: finalItems, pic: userNamaRP, minggu: selectedWeek })
      });

      if (res.ok) {
        alert("✅ Restock Bahan Baku Berhasil!");
        refreshData();
        setCart([{ item: '', customName: '', qty: 1, hargaSatuan: 0 }]); // Reset
        onClose();
      } else {
        alert("Gagal menyimpan ke server.");
      }
    } catch (e) {
      alert("Error jaringan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalBiaya = cart.reduce((sum, c) => sum + (c.qty * c.hargaSatuan), 0);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-[100] backdrop-blur-sm">
      <div className="bg-[#0a0a0a] border border-amber-900/50 rounded-2xl w-full max-w-2xl overflow-hidden shadow-[0_0_50px_rgba(217,119,6,0.1)]">
        <div className="p-6 bg-amber-950/20 border-b border-amber-900/30 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black text-amber-500 uppercase italic">🛒 Restock Bahan Baku</h2>
            <p className="text-xs text-amber-600/70 uppercase">Tambah Stok & Item Baru Sekaligus</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white">✕</button>
        </div>

        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {cart.map((row, idx) => (
            <div key={idx} className="flex flex-col md:flex-row gap-3 items-end bg-[#111] p-3 rounded-lg border border-amber-900/20">
              <div className="flex-1 w-full">
                <label className="text-[10px] text-gray-500 uppercase mb-1 block">Nama Item</label>
                <select 
                  className="w-full bg-darkBg border border-gray-800 rounded p-2 text-sm text-white"
                  value={row.item} onChange={(e) => updateCart(idx, 'item', e.target.value)}
                >
                  <option value="">-- Pilih Item --</option>
                  <option value="BARU" className="text-amber-500 font-bold">➕ BUAT ITEM BARU</option>
                  {inventoryBahan.map((b: any, i: number) => (
                    <option key={i} value={b.name}>{b.name}</option>
                  ))}
                </select>
                {row.item === 'BARU' && (
                  <input type="text" placeholder="Ketik nama item baru..." className="w-full bg-darkBg border border-amber-900/50 rounded p-2 text-sm text-white mt-2"
                    value={row.customName} onChange={(e) => updateCart(idx, 'customName', e.target.value)} />
                )}
              </div>
              
              <div className="w-full md:w-24">
                <label className="text-[10px] text-gray-500 uppercase mb-1 block">Qty</label>
                <input type="number" min="1" className="w-full bg-darkBg border border-gray-800 rounded p-2 text-sm text-white text-center"
                  value={row.qty} onChange={(e) => updateCart(idx, 'qty', parseInt(e.target.value) || 0)} />
              </div>

              <div className="w-full md:w-32">
                <label className="text-[10px] text-gray-500 uppercase mb-1 block">Harga / Pcs</label>
                <input type="number" min="0" className="w-full bg-darkBg border border-gray-800 rounded p-2 text-sm text-white text-right"
                  value={row.hargaSatuan} onChange={(e) => updateCart(idx, 'hargaSatuan', parseInt(e.target.value) || 0)} />
              </div>

              {cart.length > 1 && (
                <button onClick={() => removeRow(idx)} className="p-2 bg-red-950/30 text-red-500 rounded border border-red-900/30 hover:bg-red-900 transition-all">✕</button>
              )}
            </div>
          ))}

          <button onClick={addRow} className="w-full py-3 border border-dashed border-amber-900/50 text-amber-600 rounded-lg text-xs font-bold hover:bg-amber-950/20 uppercase tracking-widest transition-all">
            + Tambah Baris Restock
          </button>
        </div>

        <div className="p-6 bg-[#050505] border-t border-amber-900/30 flex justify-between items-center">
          <div>
            <p className="text-[10px] text-gray-500 uppercase">Total Biaya (Akan potong Kasir)</p>
            <p className="text-xl font-black text-red-400">-$ {totalBiaya.toLocaleString('id-ID')}</p>
          </div>
          <button 
            onClick={handleSubmit} 
            disabled={isSubmitting}
            className="px-8 py-3 bg-amber-600 text-white font-black uppercase text-sm rounded-lg hover:bg-amber-500 transition-all disabled:opacity-50 shadow-[0_0_15px_rgba(217,119,6,0.4)]"
          >
            {isSubmitting ? 'Memproses...' : 'BAYAR & RESTOCK'}
          </button>
        </div>
      </div>
    </div>
  );
}