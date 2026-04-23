import React, { useState, useCallback, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { 
  Upload, 
  Download, 
  Plus, 
  Trash2, 
  ChevronDown, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle2 
} from 'lucide-react';

// Импорты типов и утилит (пути могут отличаться в зависимости от структуры проекта)
// import { ForecastItem } from '../types'; 
// import { cn } from '../utils/cn';

// --- Типы (дублируем для автономности файла, если нет импорта) ---
export type ForecastStatus = 'draft' | 'confirmed' | 'adjusted';

export interface ForecastItem {
  id: string;
  date: string;
  productId: string;
  productName: string;
  productCode: string;
  productType: string;
  productClass: string;
  counterpartyId: string;
  counterpartyName: string;
  managerId: string;
  managerName: string;
  quantity: number;
  price: number;
  revenue: number;
  status: ForecastStatus;
  comment: string;
  probability?: number; // Добавлено поле вероятности для отображения
}

// --- Утилиты ---

const generateId = () => Math.random().toString(36).substring(2, 15);

const formatCurrency = (val: number) => 
  new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(val);

const formatNumber = (val: number) => 
  new Intl.NumberFormat('ru-RU').format(val);

// --- Парсер Excel ---

const parseExcelData = (data: ArrayBuffer): ForecastItem[] => {
  const workbook = XLSX.read(data, { type: 'array' });
  // Берем первый лист или ищем по имени
  const sheetName = workbook.SheetNames.find(n => n.includes('Данные')) || workbook.SheetNames[0];
  const ws = workbook.Sheets[sheetName];
  
  // Преобразуем в массив массивов для гибкого парсинга
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' }) as any[][];
  
  const items: ForecastItem[] = [];
  
  // Переменные контекста (так как в Excel есть объединенные ячейки сверху)
  let currentMonth: string = '2026-05'; // Дефолт
  let currentCounterparty: string = '';
  let currentProbability: number = 1.0; // Дефолт 100%

  const monthMap: Record<string, string> = {
    'май': '05', 'июнь': '06', 'июль': '07', 'август': '08', 'сентябрь': '09', 'октябрь': '10',
    'ноябрь': '11', 'декабрь': '12', 'январь': '01', 'февраль': '02', 'март': '03', 'апрель': '04'
  };

  let headerRowIndex = -1;
  const headers: Record<string, number> = {};

  // 1. Поиск заголовков и контекста
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const textRow = row.map((c: any) => String(c).trim().toLowerCase());
    
    // Определяем месяц
    for (const [name, num] of Object.entries(monthMap)) {
      if (textRow.some(cell => cell.startsWith(name))) {
        currentMonth = `2026-${num}`; // Предполагаем год 2026 из контекста файла
        break;
      }
    }

    // Определяем контрагента
    const cpIndex = textRow.findIndex(c => c.includes('контрагент') || c.includes('deling'));
    if (cpIndex !== -1 && row[cpIndex + 1]) {
      currentCounterparty = String(row[cpIndex + 1]);
    }

    // Определяем вероятность (ищем 20%, 80% и т.д. в строке заголовка или выше)
    // В файле это часто отдельная строка с "20%" или "80%"
    const probMatch = row.find((c: any) => String(c).includes('%'));
    if (probMatch) {
      const pVal = parseFloat(String(probMatch).replace('%', ''));
      if (!isNaN(pVal)) currentProbability = pVal / 100;
    }

    // Ищем строку заголовков таблицы
    if (textRow.includes('тмц рм') || textRow.includes('тмц') || textRow.includes('код прайс')) {
      headerRowIndex = i;
      // Маппинг колонок
      row.forEach((cell: any, idx: number) => {
        const val = String(cell).toLowerCase();
        if (val.includes('период')) headers['period'] = idx;
        if (val.includes('контрагент')) headers['counterparty'] = idx;
        if (val.includes('класс')) headers['class'] = idx;
        if (val.includes('тмц')) headers['product'] = idx;
        if (val.includes('код')) headers['code'] = idx;
        if (val.includes('цена')) headers['price'] = idx;
        if (val.includes('колич')) headers['qty'] = idx;
        if (val.includes('вероятн')) headers['prob'] = idx;
      });
      break;
    }
  }

  // 2. Парсинг данных
  if (headerRowIndex === -1) return items;

  for (let i = headerRowIndex + 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;

    // Проверяем, не началась ли новая секция (смена месяца или контрагента)
    // В Excel это часто строки, где нет данных о товаре, но есть заголовки
    const rawPeriod = row[headers['period']];
    const rawCp = row[headers['counterparty']];

    // Обновляем контекст, если нашли новые значения в строке данных
    if (rawPeriod) {
       const mStr = String(rawPeriod).toLowerCase();
       for (const [name, num] of Object.entries(monthMap)) {
         if (mStr.startsWith(name)) {
           currentMonth = `2026-${num}`;
           break;
         }
       }
    }
    // Если в колонке Контрагент есть текст, а в Товар пусто - это заголовок блока
    if (rawCp && !row[headers['product']]) {
       currentCounterparty = String(rawCp);
       continue; 
    }
    
    // Если нашли Товар
    const productName = row[headers['product']];
    if (productName && String(productName).trim() !== '' && String(productName).toLowerCase() !== 'тмц рм') {
      
      // Парсим числа
      const parseNum = (val: any) => {
        if (typeof val === 'number') return val;
        return parseFloat(String(val).replace(/[^0-9.,-]/g, '').replace(',', '.')) || 0;
      };

      const code = row[headers['code']] || '';
      const price = parseNum(row[headers['price']]);
      let qty = parseNum(row[headers['qty']]);
      
      // Вероятность: если в колонке есть, берем её. Иначе берем из контекста (20/80 блок)
      let prob = currentProbability;
      if (headers['prob'] !== undefined && row[headers['prob']]) {
         const pStr = String(row[headers['prob']]).replace('%', '');
         const pVal = parseFloat(pStr);
         if (!isNaN(pVal)) prob = pVal / 100;
      }

      // Если количество 0, можно оставить 0 или пропускать (здесь оставляем)
      
      const item: ForecastItem = {
        id: generateId(),
        date: currentMonth + '-01',
        productId: String(code),
        productName: String(productName),
        productCode: String(code),
        productType: '',
        productClass: String(row[headers['class']] || ''),
        counterpartyId: currentCounterparty, // Используем имя как ID, если нет кода
        counterpartyName: currentCounterparty,
        managerId: '',
        managerName: '',
        quantity: qty,
        price: price,
        revenue: qty * price, // Считаем сразу
        status: 'draft',
        comment: '',
        probability: prob
      };
      items.push(item);
    }
  }

  return items;
};


// --- Компонент ForecastPage ---

export default function ForecastPage() {
  const [forecasts, setForecasts] = useState<ForecastItem[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Группировка данных для отображения
  // Группа: Месяц -> Контрагент -> Товары
  const groupedData = useMemo(() => {
    const groups: Record<string, Record<string, ForecastItem[]>> = {};
    forecasts.forEach(item => {
      const monthKey = item.date.substring(0, 7); // YYYY-MM
      const cpName = item.counterpartyName || 'Не указан';
      
      if (!groups[monthKey]) groups[monthKey] = {};
      if (!groups[monthKey][cpName]) groups[monthKey][cpName] = [];
      
      groups[monthKey][cpName].push(item);
    });
    return groups;
  }, [forecasts]);

  // Итоги
  const totals = useMemo(() => {
    let rev = 0;
    let qty = 0;
    forecasts.forEach(f => { rev += f.revenue; qty += f.quantity; });
    return { rev, qty };
  }, [forecasts]);

  // Обработчики
  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setMessage(null);
    
    try {
      const buffer = await file.arrayBuffer();
      const parsedItems = parseExcelData(buffer);
      
      if (parsedItems.length === 0) {
        setMessage({ type: 'error', text: 'Не удалось найти данные. Проверьте формат файла.' });
      } else {
        // Объединяем с существующими или заменяем?
        // В данном случае заменим для простоты, или добавим. 
        // Добавим к текущим (merge by ID если нужно, но тут новые ID)
        setForecasts(prev => [...prev, ...parsedItems]);
        // Раскрываем новые группы
        const newKeys = new Set([...Array.from(expandedGroups), ...Object.keys(groupedData)]);
        setExpandedGroups(newKeys);
        
        setMessage({ type: 'success', text: `Загружено ${parsedItems.length} позиций.` });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Ошибка при чтении файла.' });
    } finally {
      setLoading(false);
      // Сброс input value
      if (e.target) e.target.value = '';
    }
  }, [expandedGroups, groupedData]);

  const handleUpdate = useCallback((id: string, field: 'quantity' | 'price', value: string) => {
    const numVal = parseFloat(value.replace(',', '.')) || 0;
    
    setForecasts(prev => prev.map(item => {
      if (item.id === id) {
        const newItem = { ...item };
        if (field === 'quantity') newItem.quantity = numVal;
        if (field === 'price') newItem.price = numVal;
        newItem.revenue = newItem.quantity * newItem.price;
        return newItem;
      }
      return item;
    }));
  }, []);

  const handleExport = useCallback(() => {
    const ws = XLSX.utils.json_to_sheet(forecasts, {
      header: ['date', 'counterpartyName', 'productName', 'productCode', 'quantity', 'price', 'revenue']
    });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Прогноз");
    XLSX.writeFile(wb, `Forecast_Export_${new Date().toISOString().slice(0,10)}.xlsx`);
  }, [forecasts]);

  const toggleGroup = (key: string) => {
    const next = new Set(expandedGroups);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setExpandedGroups(next);
  };

  // Иконки месяцев
  const monthNames: Record<string, string> = {
    '01': 'Январь', '02': 'Февраль', '03': 'Март', '04': 'Апрель', '05': 'Май', '06': 'Июнь',
    '07': 'Июль', '08': 'Август', '09': 'Сентябрь', '10': 'Октябрь', '11': 'Ноябрь', '12': 'Декабрь'
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      
      {/* Заголовок и Тулбар */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Скользящий прогноз</h1>
          <p className="text-sm text-gray-500">Импорт из Excel, ручная корректировка</p>
        </div>
        
        <div className="flex gap-2">
          <label className="cursor-pointer bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 transition shadow-sm">
            <Upload size={18} />
            <span>Импорт Excel</span>
            <input type="file" accept=".xlsx,.xls" className="hidden" onChange={handleFileUpload} disabled={loading} />
          </label>
          
          <button onClick={handleExport} className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 transition shadow-sm">
            <Download size={18} />
            <span>Экспорт</span>
          </button>
        </div>
      </div>

      {/* Уведомления */}
      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-3 ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {message.type === 'success' ? <CheckCircle2 /> : <AlertCircle />}
          <span className="text-sm font-medium">{message.text}</span>
          <button onClick={() => setMessage(null)} className="ml-auto opacity-70 hover:opacity-100">✕</button>
        </div>
      )}

      {/* Статистика */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 uppercase">Всего позиций</p>
          <p className="text-2xl font-bold text-gray-900">{forecasts.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 uppercase">Общее кол-во (тыс. шт)</p>
          <p className="text-2xl font-bold text-blue-600">{formatNumber(totals.qty)}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <p className="text-xs text-gray-500 uppercase">Общая выручка</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totals.rev)}</p>
        </div>
      </div>

      {/* Таблица Прогноза */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {forecasts.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <FileSpreadsheet className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">Нет данных</p>
            <p className="text-sm">Загрузите план продаж из Excel файла (СП ОБ / СП РМ)</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 w-10"></th>
                  <th className="px-4 py-3">Период / Контрагент</th>
                  <th className="px-4 py-3">ТМЦ / Код</th>
                  <th className="px-4 py-3 w-32 text-right">Цена (за 1 тыс.)</th>
                  <th className="px-4 py-3 w-32 text-right">Количество</th>
                  <th className="px-4 py-3 w-32 text-right">Выручка</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {Object.entries(groupedData).map(([month, cpGroups]) => {
                  const monthLabel = monthNames[month.split('-')[1]] || month;
                  const monthKey = month;
                  const isExpanded = expandedGroups.has(monthKey);

                  return (
                    <React.Fragment key={monthKey}>
                      {/* Строка месяца */}
                      <tr className="bg-blue-50/50 hover:bg-blue-50 cursor-pointer group" onClick={() => toggleGroup(monthKey)}>
                        <td className="px-4 py-2">
                          <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                        </td>
                        <td className="px-4 py-2 font-bold text-blue-800" colSpan={5}>
                          {monthLabel} 2026
                        </td>
                      </tr>

                      {isExpanded && Object.entries(cpGroups).map(([cpName, items]) => (
                        <React.Fragment key={`${monthKey}-${cpName}`}>
                          {/* Строка контрагента */}
                          <tr className="bg-gray-50/80">
                            <td className="px-4 py-2"></td>
                            <td className="px-4 py-2 font-semibold text-gray-700" colSpan={5}>
                              {cpName}
                            </td>
                          </tr>

                          {/* Строки товаров */}
                          {items.map(item => (
                            <tr key={item.id} className="hover:bg-gray-50">
                              <td className="px-4 py-2"></td>
                              <td className="px-4 py-2">
                                <div className="font-medium text-gray-900">{item.productName}</div>
                                <div className="text-xs text-gray-500">Код: {item.productCode}</div>
                              </td>
                              <td className="px-4 py-2 text-right text-gray-600">
                                {formatCurrency(item.price)}
                              </td>
                              <td className="px-4 py-2">
                                <input
                                  type="text"
                                  value={item.quantity.toString().replace('.', ',')}
                                  onChange={(e) => handleUpdate(item.id, 'quantity', e.target.value)}
                                  className="w-24 px-2 py-1 border border-gray-300 rounded text-right focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                              </td>
                              <td className="px-4 py-2 text-right font-medium text-gray-900">
                                {formatCurrency(item.revenue)}
                              </td>
                            </tr>
                          ))}
                        </React.Fragment>
                      ))}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}