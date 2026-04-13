export function Dashboard() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Главная</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded shadow"><p className="text-gray-500">Общая выручка</p><p className="text-xl font-bold">—</p></div>
        <div className="bg-white p-4 rounded shadow"><p className="text-gray-500">Активных прогнозов</p><p className="text-xl font-bold">—</p></div>
        <div className="bg-white p-4 rounded shadow"><p className="text-gray-500">Статус системы</p><p className="text-green-600 font-bold">Работает</p></div>
      </div>
    </div>
  );
}