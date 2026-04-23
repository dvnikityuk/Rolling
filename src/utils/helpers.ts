// ==================== Утилиты ====================

/**
 * Форматирование числа: 1 234 567
 */
export function formatNumber(value: number): string {
  if (value === undefined || value === null || isNaN(value)) return '0';
  return Math.round(value).toLocaleString('ru-RU');
}

/**
 * Форматирование валюты: 1 234 567 ₽
 */
export function formatCurrency(value: number): string {
  if (value === undefined || value === null || isNaN(value)) return '0 ₽';
  return Math.round(value).toLocaleString('ru-RU') + ' ₽';
}

/**
 * Генерация уникального ID
 */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

/**
 * Получить название месяца на русском по дате (строка или Date)
 * Формат: "2025-07-15" -> "Июль 2025"
 */
export function getMonthName(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '—';
  const months = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
  ];
  return months[d.getMonth()] + ' ' + d.getFullYear();
}

/**
 * Получить ключ месяца в формате "YYYY-MM"
 */
export function getMonthKey(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

/**
 * Получить следующие N месяцев начиная с текущего
 * Возвращает массив ключей в формате "YYYY-MM"
 */
export function getNextMonths(count: number): string[] {
  const result: string[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    result.push(`${y}-${m}`);
  }
  return result;
}

/**
 * Парсинг даты из Excel (число или строка)
 * Excel хранит даты как количество дней с 01.01.1900
 */
export function parseExcelDate(value: unknown): string {
  if (typeof value === 'string') {
    // Пытаемся распарсить строку "2025-07-15" или "15.07.2025"
    const d = new Date(value);
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
    // Пытаемся формат DD.MM.YYYY
    const parts = value.split('.');
    if (parts.length === 3) {
      const day = parts[0].padStart(2, '0');
      const month = parts[1].padStart(2, '0');
      const year = parts[2].length === 2 ? '20' + parts[2] : parts[2];
      return `${year}-${month}-${day}`;
    }
    return value;
  }
  if (typeof value === 'number') {
    // Excel serial date: дни с 01.01.1900 (с багом високосного 1900)
    const excelEpoch = new Date(1899, 11, 30);
    const d = new Date(excelEpoch.getTime() + value * 86400000);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  return String(value);
}

/**
 * Информация о текущем финансовом году
 * Финансовый год начинается в апреле (мес. 4)
 */
export function getCurrentFiscalYear(): { start: number; end: number; label: string } {
  const now = new Date();
  const month = now.getMonth() + 1; // 1-12

  let fy: number;
  if (month >= 4) {
    fy = now.getFullYear();
  } else {
    fy = now.getFullYear() - 1;
  }

  return {
    start: fy,
    end: fy + 1,
    label: `Финансовый год ${fy}/${fy + 1}`,
  };
}
