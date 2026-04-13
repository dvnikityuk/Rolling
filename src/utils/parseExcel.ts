import * as XLSX from 'xlsx';

export interface ParsedRow {
  period: string;
  counterparty: string;
  code: string;
  name: string;
  price: number;
  qty: number;
}

export async function parseDelingExcel(file: File): Promise<ParsedRow[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

  const results: ParsedRow[] = [];
  let currentPeriod = '2026-05';
  
  for (const row of json) {
    if (!row || row.length < 5) continue;
    
    // Логика определения месяца
    const firstCell = String(row[0] || '').toLowerCase();
    if (firstCell.includes('май')) currentPeriod = '2026-05';
    if (firstCell.includes('июнь')) currentPeriod = '2026-06';
    if (firstCell.includes('июль')) currentPeriod = '2026-07';

    const code = String(row[4] || '').trim();
    const name = String(row[3] || '').trim();
    
    // Парсинг цены (очистка от валюты)
    const priceStr = String(row[5] || row[6] || '0').replace(/[^\d.,]/g, '').replace(',', '.');
    const price = parseFloat(priceStr) || 0;
    
    // Парсинг количества
    const qtyStr = String(row[7] || '0').replace(/[^\d.,-]/g, '').replace(',', '.');
    const qty = parseFloat(qtyStr) || 0;

    // Фильтр: только если есть код и количество > 0
    if (code && code !== '(пусто)' && qty !== 0) {
      results.push({
        period: currentPeriod,
        counterparty: 'Deling Food', // По умолчанию из вашего файла
        code: code,
        name: name,
        price: price,
        qty: qty
      });
    }
  }
  return results;
}