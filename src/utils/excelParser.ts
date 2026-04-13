// src/utils/excelParser.ts
import * as XLSX from 'xlsx';
import { ForecastRow } from '../types';
import { v4 as uuidv4 } from 'uuid';

const MONTHS_RU: Record<string, string> = {
  'май': 'Май', 'июнь': 'Июнь', 'июль': 'Июль', 'август': 'Август',
  'сентябрь': 'Сентябрь', 'октябрь': 'Октябрь', 'ноябрь': 'Ноябрь', 'декабрь': 'Декабрь',
  'январь': 'Январь', 'февраль': 'Февраль', 'март': 'Март', 'апрель': 'Апрель'
};

export function parseDelingExcel(file: File): Promise<ForecastRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0]; // Берем первый лист
        const worksheet = workbook.Sheets[sheetName];
        
        // Преобразуем в массив массивов, чтобы ходить по строкам
        const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' }) as any[][];

        const result: ForecastRow[] = [];
        
        let currentMonth = '';
        let currentDate = '';
        let currentCounterparty = '';
        let currentProbability = '';

        // Пропускаем первые строки заголовков, ищем начало данных
        for (let i = 0; i < rows.length; i++) {
          const row = rows[i];
          const rowStr = row.map(c => String(c).trim().toLowerCase()).join(' ');

          // 1. Ловим Месяц (обычно отдельная строка или в ячейке A)
          if (row[0] && typeof row[0] === 'string' && MONTHS_RU[row[0].toLowerCase()]) {
            currentMonth = MONTHS_RU[row[0].toLowerCase()];
          }
          
          // 2. Ловим Дату
          if (row[0] && String(row[0]).includes('/')) {
            currentDate = String(row[0]);
          }

          // 3. Ловим Контрагента
          if (rowStr.includes('контрагент') || (row[1] && String(row[1]).includes('Food'))) {
             // Иногда имя контрагента во второй колонке
             currentCounterparty = row[1] ? String(row[1]).trim() : currentCounterparty;
          }

          // 4. Ловим Вероятность (часто идет в заголовках блока 20%, 80%)
          if (row[8] && String(row[8]).includes('%')) {
             currentProbability = String(row[8]).trim();
          }

          // 5. Пропускаем строку заголовков таблицы
          if (rowStr.includes('период') && rowStr.includes('тмц')) continue;

          // 6. Если есть Код и ТМЦ - значит это строка данных
          // Код обычно в колонке 4 (E), ТМЦ в 3 (D)
          const code = row[4] ? String(row[4]).trim() : '';
          const tmz = row[3] ? String(row[3]).trim() : '';

          if (code && code !== '(пусто)' && tmz) {
             // Парсим числа, убирая мусор (€, пробелы)
             const parseNum = (val: any) => {
               if (!val) return 0;
               const s = String(val).replace(/[^0-9.,-]/g, '').replace(',', '.');
               return parseFloat(s) || 0;
             };

             // Ищем вероятность в строке товара (иногда она там), иначе берем из заголовка блока
             let prob = currentProbability;
             if (row[9] && String(row[9]).includes('%')) {
               prob = String(row[9]).trim();
             }

             result.push({
               id: uuidv4(),
               monthLabel: currentMonth,
               dateStr: currentDate,
               counterparty: currentCounterparty,
               classType: String(row[2] || ''),
               tmz: tmz,
               code: code,
               pricePer1k: parseNum(row[5]),
               priceEur: parseNum(row[6]),
               quantity: parseNum(row[7]),
               revenue: parseNum(row[8]), // В файле это часто формула или пусто, считаем сами
               probability: prob,
               isNew: false
             });
          }
        }
        resolve(result);
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsArrayBuffer(file);
  });
}