// src/types.ts

export type UserRole = 'admin' | 'manager';

export interface ForecastRow {
  id: string;
  monthLabel: string; // "май", "июнь" и т.д.
  dateStr: string;    // "5/1/26"
  counterparty: string;
  classType: string;  // "Класс" из файла
  tmz: string;        // ТМЦ
  code: string;       // Код прайс
  pricePer1k: number; // Цена за тыс. штук
  priceEur: number;   // Цена евро (скидка)
  quantity: number;   // Количество
  revenue: number;    // Выручка
  probability: string; // Вероятность сделки (20%, 80%)
  isNew: boolean;     // Флаг NEW
}

export interface AppState {
  user: { email: string; role: UserRole } | null;
  data: ForecastRow[];
  isLoading: boolean;
}