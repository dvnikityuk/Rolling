import React, { useState, useMemo, useCallback } from 'react';
import { ForecastItem } from './types';
import { parseDelingExcel } from './utils/parseExcel';

export default function App() {
  const [forecasts, setForecasts] = useState<ForecastItem[]>([]);
  const [message, setMessage] = useState<string>('');

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsed = await parseDelingExcel(file);
      
      const newForecasts: ForecastItem[] = parsed.map((item, idx) => ({
        id: `f_${Date.now()}_${idx}`,
        date: item.period + '-15',
        productId: item.code,
        productName: item.name,
        productCode: item.code,
        counterpartyId: 'cp1',
        counterpartyName: item.counterparty,
        managerId: 'mgr1',
        managerName: 'Менеджер',
        quantity: item.qty,
        price: item.price,
        revenue: item.qty * item.price,
        status: 'draft',
        createdAt: new Date().toISOString()
      }));

      setForecasts(prev => [...prev, ...newForecasts]);
      setMessage(`✅ Успешно загружено ${newForecasts.length} позиций`);
    } catch (error) {
      console.error(error);
      setMessage('❌ Ошибка при чтении файла');
    }
  }, []);

  const handleCellChange = useCallback((id: string, field: 'quantity' | 'price', value: number) => {
    setForecasts(prev => prev.map(f => {
      if (f.id === id) {
        const updated = { ...f, [field]: value };
        updated.revenue = updated.quantity * updated.price;
        return updated;
      }
      return f;
    }));
  }, []);

  const totalRevenue = useMemo(() => forecasts.reduce((sum, f) => sum + f.revenue, 0), [forecasts]);
  const fmtCur = (val: number) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'EUR' }).format(val);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Скользящий прогноз продаж</h1>
        
        {/* Импорт */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">Импорт Excel</h2>
          <input 
            type="file" 
            accept=".xlsx" 
            onChange={handleFileUpload} 
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          {message && <p className="mt-3 text-sm font-medium text-gray-700">{message}</p>}
        </div>

        {/* Итоги */}
        <div className="bg-blue-600 text-white p-6 rounded-xl shadow-lg flex justify-between items-center">
          <span className="text-lg">Общая выручка:</span>
          <span className="text-3xl font-bold">{fmtCur(totalRevenue)}</span>
        </div>

        {/* Таблица */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="p-4 font-semibold text-gray-600">Месяц</th>
                <th className="p-4 font-semibold text-gray-600">Контрагент</th>
                <th className="p-4 font-semibold text-gray-600">ТМЦ / Код</th>
                <th className="p-4 font-semibold text-gray-600 text-right">Цена</th>
                <th className="p-4 font-semibold text-gray-600 text-right">Кол-во</th>
                <th className="p-4 font-semibold text-gray-600 text-right">Выручка</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {forecasts.map(f => (
                <tr key={f.id} className="hover:bg-blue-50 transition-colors">
                  <td className="p-4 text-sm text-gray-500">{f.date}</td>
                  <td className="p-4 font-medium">{f.counterpartyName}</td>
                  <td className="p-4">
                    <div>{f.productName}</div>
                    <div className="text-xs text-gray-400">{f.productCode}</div>
                  </td>
                  <td className="p-4 text-right">
                    <input type="number" value={f.price} onChange={e => handleCellChange(f.id, 'price', Number(e.target.value))} className="w-24 p-1 text-right border rounded" />
                  </td>
                  <td className="p-4 text-right">
                    <input type="number" value={f.quantity} onChange={e => handleCellChange(f.id, 'quantity', Number(e.target.value))} className="w-24 p-1 text-right border rounded" />
                  </td>
                  <td className="p-4 text-right font-bold text-blue-700">{fmtCur(f.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {forecasts.length === 0 && (
            <div className="p-12 text-center text-gray-400">Загрузите файл, чтобы увидеть данные</div>
          )}
        </div>
      </div>
    </div>
  );
}