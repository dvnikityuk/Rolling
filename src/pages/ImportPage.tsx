export function ImportPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Импорт плана</h1>
      <div className="border-2 border-dashed p-8 text-center rounded bg-white">
        <p className="text-gray-500">Перетащите Excel/CSV файл сюда</p>
        <input type="file" className="mt-2 block mx-auto" />
      </div>
    </div>
  );
}