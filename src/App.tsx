// src/App.tsx
import { useState, useCallback } from 'react';
import { parseDelingExcel } from './utils/excelParser';
import { ForecastRow } from './types';

function App() {
  const [data, setData] = useState<ForecastRow[]>([]);
  const [isImporting, setIsImporting] = useState(false);

  // Обработка загрузки файла
  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const parsedData = await parseDelingExcel(file);
      setData(parsedData);
      alert(`Успешно загружено строк: ${parsedData.length}`);
    } catch (error) {
      console.error(error);
      alert('Ошибка при чтении файла');
    } finally {
      setIsImporting(false);
    }
  }, []);

  // Редактирование ячейки
  const handleEdit = (id: string, field: keyof ForecastRow, value: any) => {
    setData(prev => prev.map(row => {
      if (row.id === id) {
        const newRow = { ...row, [field]: value };
        // Пересчитываем выручку, если меняем цену или количество
        if (field === 'priceEur' || field === 'quantity') {
          newRow.revenue = Number(newRow.quantity) * Number(newRow.priceEur);
        }
        return newRow;
      }
      return row;
    }));
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans">
      <header className="mb-6 flex justify-between items-center bg-white p-4 rounded-lg shadow">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Прогноз Deling Food</h1>
          <p className="text-sm text-gray-500">Загрузка файлов СП ОБ / СП РМ</p>
        </div>
        
        <div className="flex gap-3">
           {/* Кнопка загрузки */}
           <label className={`cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition ${isImporting ? 'opacity-50' : ''}`}>
            <span>{isImporting ? 'Загрузка...' : '📂 Загрузить Excel'}</span>
            <input type="file" accept=".xlsx, .xls" className="hidden" onChange={handleFileUpload} disabled={isImporting} />
          </label>
        </div>
      </header>

      {data.length === 0 ? (
        <div className="text-center py-20 bg-white rounded shadow border-2 border-dashed border-gray-300">
          <p className="text-xl text-gray-400">Нет данных. Загрузите файл Excel.</p>
        </div>
      ) : (
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 uppercase font-semibold">
              <tr>
                <th className="px-4 py-3 border-b">Месяц</th>
                <th className="px-4 py-3 border-b">Контрагент</th>
                <th className="px-4 py-3 border-b">ТМЦ</th>
                <th className="px-4 py-3 border-b">Код</th>
                <th className="px-4 py-3 border-b text-right">Цена (€)</th>
                <th className="px-4 py-3 border-b text-right">Кол-во</th>
                <th className="px-4 py-3 border-b text-right">Выручка</th>
                <th className="px-4 py-3 border-b">Вероятность</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id} className="border-b hover:bg-blue-50 transition">
                  <td className="px-4 py-2 font-medium">{row.monthLabel}</td>
                  <td className="px-4 py-2">{row.counterparty}</td>
                  <td className="px-4 py-2">
                    <div>{row.tmz}</div>
                    <div className="text-xs text-gray-400">{row.classType}</div>
                  </td>
                  <td className="px-4 py-2 font-mono text-xs">{row.code}</td>
                  
                  {/* Редактируемая Цена */}
                  <td className="px-4 py-2 text-right">
                    <input 
                      type="number" 
                      value={row.priceEur} 
                      onChange={(e) => handleEdit(row.id, 'priceEur', e.target.value)}
                      className="w-24 text-right border rounded px-1 py-0.5 focus:ring-2 ring-blue-500 outline-none"
                    />
                  </td>

                  {/* Редактируемое Количество */}
                  <td className="px-4 py-2 text-right">
                    <input 
                      type="number" 
                      value={row.quantity} 
                      onChange={(e) => handleEdit(row.id, 'quantity', e.target.value)}
                      className="w-20 text-right border rounded px-1 py-0.5 focus:ring-2 ring-blue-500 outline-none font-bold text-blue-700"
                    />
                  </td>

                  {/* Автоматическая Выручка */}
                  <td className="px-4 py-2 text-right font-medium">
                    {row.revenue.toLocaleString('ru-RU', { minimumFractionDigits: 2 })} €
                  </td>
                  
                  <td className="px-4 py-2">
                    <span className={`px-2 py-1 rounded text-xs ${row.probability === '80%' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {row.probability || '—'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {/* Итого */}
      {data.length > 0 && (
        <div className="mt-4 flex justify-end">
          <div className="bg-gray-800 text-white px-6 py-3 rounded shadow">
            Итого выручка: <b>{data.reduce((sum, r) => sum + r.revenue, 0).toLocaleString('ru-RU')} €</b>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;