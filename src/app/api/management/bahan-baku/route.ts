import { NextResponse } from "next/server";
import { google } from "googleapis";

export const dynamic = 'force-dynamic';

async function initSheets() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: (process.env.GOOGLE_PRIVATE_KEY || "").replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  return google.sheets({ version: 'v4', auth });
}

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    const { type, pic, minggu } = payload;
    
    // Support single item (Ambil/Taruh) atau Multiple item (Restock Massal)
    const itemsToProcess = payload.items || [{ item: payload.item, qty: payload.qty, hargaSatuan: payload.hargaSatuan }];

    const sheets = await initSheets();
    const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
    const timeStr = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });

    // 1. Tarik data Master buat ngecek Baris Ke Berapa
    const masterRes = await sheets.spreadsheets.values.get({ spreadsheetId, range: 'Master_Bahan_Baku!A:D' });
    const masterRows = masterRes.data.values || [];

    const promises: any[] = [];
    let totalPengeluaran = 0;
    let restockDescriptions: string[] = [];

    for (const data of itemsToProcess) {
      let finalQty = parseInt(data.qty) || 0;
      let harga = parseInt(data.hargaSatuan) || 0;
      let totalHarga = finalQty * harga;

      // Taruh / Restock = Nambah. Kalau Ambil = Ngurang.
      if (type === 'AMBIL') finalQty = -Math.abs(finalQty);

      // Cari item ini ada di baris ke berapa di Master Sheets
      let rowIndex = -1;
      let currentStock = 0;
      for (let i = 0; i < masterRows.length; i++) {
        if (masterRows[i][0] === data.item) {
          rowIndex = i + 1; // +1 karena index array mulai dari 0
          currentStock = parseInt(masterRows[i][2]) || 0;
          break;
        }
      }

      const newStock = currentStock + finalQty;

      if (rowIndex !== -1) {
        // JIKA BARANG SUDAH ADA: Update langsung sel Stok di Kolom C
        promises.push(sheets.spreadsheets.values.update({
          spreadsheetId,
          range: `Master_Bahan_Baku!C${rowIndex}`,
          valueInputOption: 'USER_ENTERED',
          requestBody: { values: [[newStock]] }
        }));
      } else {
        // JIKA BARANG BARU: Tambahkan baris baru di Master Bahan Baku
        promises.push(sheets.spreadsheets.values.append({
          spreadsheetId,
          range: 'Master_Bahan_Baku!A:D',
          valueInputOption: 'USER_ENTERED',
          requestBody: { values: [[data.item, 'Bahan Baru', newStock, harga]] }
        }));
      }

      // Catat log sejarah pergerakannya
      promises.push(sheets.spreadsheets.values.append({
        spreadsheetId,
        range: 'Log_Bahan_Baku!A:G',
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [[timeStr, data.item, finalQty, harga, totalHarga, pic, minggu]] }
      }));

      if (type === 'RESTOCK') {
        totalPengeluaran += totalHarga;
        restockDescriptions.push(`${data.item} (${data.qty}x)`);
      }
    }

    // Kalau Restock, potong langsung ke Uang Kasir (Log Pengeluaran)
    if (type === 'RESTOCK' && totalPengeluaran > 0) {
      promises.push(sheets.spreadsheets.values.append({
        spreadsheetId,
        range: 'Log_Pengeluaran!A:F',
        valueInputOption: 'USER_ENTERED',
        requestBody: {
          values: [[timeStr, minggu, pic, 'Bahan Baku', `Restock Massal: ${restockDescriptions.join(', ')}`, totalPengeluaran]]
        }
      }));
    }

    await Promise.all(promises);
    return NextResponse.json({ success: true });

  } catch (error) {
    return NextResponse.json({ error: "Gagal memproses data" }, { status: 500 });
  }
}