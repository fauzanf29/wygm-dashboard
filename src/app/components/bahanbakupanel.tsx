"use client";
import React from 'react';

export default function BahanBakuPanel({ inventoryBahan, userNamaRP, selectedWeek, refreshData }: { 
  inventoryBahan: any[], 
  userNamaRP: string,
  selectedWeek: string,
  refreshData: () => void 
}) {

  // 👇 MESIN MUTASI BAHAN BAKU DITANAM DI SINI 👇
  const handleBahanAction = async (item: any, type: 'AMBIL' | 'TARUH' | 'RESTOCK', hargaInput?: number) => {
    const qty = prompt(`Berapa banyak ${item.name} yang mau di ${type.toLowerCase()}?`);
    if (!qty || isNaN(Number(qty))) return;

    try {
      const res = await fetch('/api/management/bahan-baku', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item: item.name,
          qty: Number(qty),
          type: type,
          pic: userNamaRP,
          minggu: selectedWeek,
          hargaSatuan: hargaInput || item.hargaModal
        })
      });
      
      if (res.ok) {
        alert(`✅ Berhasil! Stok ${item.name} sudah di-update.`);
        refreshData(); // Manggil fungsi fetchInventory dari page.tsx
      } else {
        alert("Gagal memproses data di server.");
      }
    } catch (e) {
      alert("Terjadi kesalahan jaringan.");
    }
  };

  if (!inventoryBahan) return <div className="text-amber-500 animate-pulse">Memuat Gudang...</div>;

  return (
    <div className="bg-[#0a0a0a] border border-amber-900/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(217,119,6,0.05)]">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <span className="text-2xl">📦</span>
          <div>
            <h2 className="text-lg font-black text-amber-500 uppercase tracking-widest italic">Gudang Bahan Baku</h2>
            <p className="text-[10px] text-amber-500/50 uppercase tracking-widest">Audit Bahan Mentah & Dapur</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {inventoryBahan.map((bahan, idx) => (
          <div key={idx} className="bg-[#111] border border-amber-900/20 rounded-xl p-4 hover:border-amber-500/40 transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-gray-300 font-bold text-sm group-hover:text-amber-400 transition-colors">{bahan.name}</h3>
                <p className="text-[10px] text-amber-600/70 uppercase font-bold tracking-tighter">{bahan.kategori}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-white block leading-none">{bahan.qty}</span>
                <span className="text-[9px] text-gray-500 uppercase">Sisa Unit</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button 
                onClick={() => handleBahanAction(bahan, 'AMBIL')} 
                className="py-2 bg-red-950/30 border border-red-900/50 text-red-500 text-[10px] font-bold rounded-lg hover:bg-red-500 hover:text-white transition-all"
              >
                AMBIL
              </button>
              
              <button 
                onClick={() => handleBahanAction(bahan, 'TARUH')} 
                className="py-2 bg-green-950/30 border border-green-900/50 text-green-500 text-[10px] font-bold rounded-lg hover:bg-green-500 hover:text-white transition-all"
              >
                TARUH
              </button>
              
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}