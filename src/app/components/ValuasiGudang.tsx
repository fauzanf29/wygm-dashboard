"use client";

import React from 'react';

// Terima props tambahan inventoryBahan
export default function ValuasiGudang({ inventory, inventoryBahan }: { inventory: any[], inventoryBahan: any[] }) {
  // 1. Kalkulasi Matematika dari Sisa Stok MINUMAN (Punya Harga Jual)
  const valuasiMinuman = inventory?.reduce((acc, item) => {
    const qty = item.stock || 0;
    const hargaJual = item.price || 0;
    const hargaModal = item.modal || 0;

    const kotorItem = qty * hargaJual;
    const modalItem = qty * hargaModal;

    acc.totalKotor += kotorItem;
    acc.totalModal += modalItem;
    return acc;
  }, { totalKotor: 0, totalModal: 0 });

  // 2. Kalkulasi Matematika dari Sisa Stok BAHAN BAKU (Hanya Beban Modal)
  const valuasiBahanBaku = inventoryBahan?.reduce((acc, item) => {
    const qty = item.qty || item.stock || 0;
    const hargaModal = item.hargaModal || item.cogs || 0;
    
    acc.totalModal += (qty * hargaModal);
    return acc;
  }, { totalModal: 0 });

  // 3. Gabungkan Semua Valuasi
  const totalKotorGlobal = valuasiMinuman.totalKotor;
  const totalModalGlobal = valuasiMinuman.totalModal + valuasiBahanBaku.totalModal;

  // 4. Potongan & Keuntungan Bersih Global (Setoran sekarang 30% sesuai instruksi Bos sebelumnya)
  const potonganSetoran = totalKotorGlobal * 0.3; 
  const bersih = totalKotorGlobal - potonganSetoran - totalModalGlobal;

  // 5. Filter barang yang masih ada sisa stoknya aja (Untuk tampilan list)
  const stokMinumanTersisa = inventory?.filter((item: any) => (item.stock || 0) > 0) || [];
  const stokBahanTersisa = inventoryBahan?.filter((item: any) => (item.qty || item.stock || 0) > 0) || [];
  const totalJenisTersisa = stokMinumanTersisa.length + stokBahanTersisa.length;

  return (
    <div className="bg-cardBg border border-gray-800 rounded-3xl overflow-hidden shadow-2xl mt-8">
      {/* HEADER */}
      <div className="p-6 border-b border-gray-800 bg-darkBg/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h3 className="font-black italic uppercase tracking-widest text-sm text-green-500 flex items-center gap-2">
            💎 Estimasi Valuasi Gudang (Gabungan)
          
          </h3>
          <p className="text-[10px] text-gray-500 uppercase mt-1">Potensi pendapatan jika semua stok laku (Termasuk Beban Bahan Baku)</p>
        </div>
        <div className="bg-green-900/20 border border-green-800/50 px-4 py-1.5 rounded-full">
          <p className="text-[10px] text-green-500 font-bold uppercase tracking-widest">
            Total {totalJenisTersisa} Jenis Item Tersisa
          </p>
        </div>
      </div>

      {/* TAMPILAN ANGKA GLOBAL */}
      <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-gray-800">
        <div className="p-5 bg-black/20">
          <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-1">Total Kotor (Potensi)</p>
          <p className="text-xl font-black text-gray-200">$ {totalKotorGlobal.toLocaleString('id-ID')}</p>
        </div>
        <div className="p-5 bg-orange-900/10">
          <p className="text-[9px] text-orange-400 font-bold uppercase tracking-widest mb-1">Beban Modal (All) (-)</p>
          <p className="text-xl font-black text-orange-400">-$ {totalModalGlobal.toLocaleString('id-ID')}</p>
        </div>
        <div className="p-5 bg-red-900/10">
          <p className="text-[9px] text-red-400 font-bold uppercase tracking-widest mb-1">Setoran 30% (-)</p>
          <p className="text-xl font-black text-red-400">-$ {potonganSetoran.toLocaleString('id-ID')}</p>
        </div>
        <div className="p-5 bg-green-900/20 relative overflow-hidden flex flex-col justify-center">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-green-500/10 rounded-full blur-xl pointer-events-none"></div>
          <p className="text-[9px] text-green-400 font-bold uppercase tracking-widest mb-1 relative z-10">Estimasi Bersih</p>
          <p className="text-2xl font-black text-green-400 relative z-10">$ {bersih.toLocaleString('id-ID')}</p>
        </div>
      </div>

      {/* RINCIAN ASET MENGENDAP (MINUMAN SAJA) */}
      <div className="p-6 border-t border-gray-800 bg-black/40">
        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-4">Rincian Minuman Mengendap</p>
        
        {stokMinumanTersisa.length === 0 ? (
          <p className="text-sm text-gray-600 font-bold italic">Gudang Minuman Kosong!</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {stokMinumanTersisa.map((item: any, idx: number) => {
              const kotor = item.stock * (item.price || 0);
              const modal = item.stock * (item.modal || 0);
              const setor = kotor * 0.3; // Disesuaikan dengan rate baru 30%
              const profitBersih = kotor - setor - modal;

              return (
                <div key={idx} className="bg-darkBg border border-gray-700/50 pr-4 pl-3 py-2 rounded-xl flex items-center gap-3 hover:border-gray-500 transition-colors group">
                  <div>
                    <span className="text-gray-300 font-black text-xs uppercase tracking-wide block">{item.name}</span>
                    <span className="text-[8px] text-green-500/70 font-bold uppercase tracking-widest group-hover:text-green-400 transition-colors">
                      +$ {profitBersih.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <span className="bg-blue-900/20 text-blue-400 border border-blue-800/30 px-2 py-1 rounded text-xs font-black shadow-inner">
                    {item.stock}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* RINCIAN BAHAN BAKU MENGENDAP */}
      <div className="p-6 border-t border-gray-800 bg-amber-950/10">
        <p className="text-[10px] text-amber-500 font-bold uppercase tracking-widest mb-4">Rincian Bahan Baku (Beban Modal)</p>
        
        {stokBahanTersisa.length === 0 ? (
          <p className="text-sm text-amber-600/50 font-bold italic">Gudang Bahan Baku Kosong!</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {stokBahanTersisa.map((item: any, idx: number) => {
              const modal = (item.qty || item.stock || 0) * (item.hargaModal || 0);

              return (
                <div key={idx} className="bg-darkBg border border-amber-900/30 pr-4 pl-3 py-2 rounded-xl flex items-center gap-3 hover:border-amber-500/50 transition-colors group">
                  <div>
                    <span className="text-gray-300 font-black text-xs uppercase tracking-wide block">{item.name}</span>
                    <span className="text-[8px] text-orange-400/70 font-bold uppercase tracking-widest group-hover:text-orange-400 transition-colors">
                      -$ {modal.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <span className="bg-amber-900/20 text-amber-400 border border-amber-800/30 px-2 py-1 rounded text-xs font-black shadow-inner">
                    {item.qty || item.stock}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* KETERANGAN PROYEKSI KAS */}
      <div className="p-5 bg-blue-950/30 border-t border-blue-900/50 flex items-start gap-4">
        <div className="text-2xl mt-1 animate-bounce">💡</div>
        <div>
          <p className="text-[10px] text-blue-400 font-black uppercase tracking-widest mb-1">Proyeksi Kas Brankas</p>
          <p className="text-xs text-blue-200/80 leading-relaxed font-medium">
            Jika seluruh sisa minuman laku terjual, maka Kas Brankas (setelah dipotong pengembalian uang modal minuman, beban modal bahan baku, dan setoran wajib 30%) akan mendapat <strong className="text-green-400">suntikan dana bersih tambahan sebesar $ {bersih.toLocaleString('id-ID')}</strong>.
          </p>
        </div>
      </div>

    </div>
  );
}