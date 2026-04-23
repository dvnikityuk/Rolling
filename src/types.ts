// src/types.ts

export type UserRole = 'admin' | 'manager';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
}

export interface Product {
  id: string;
  name: string;
  code: string;
  price: number;
  type?: string;
  class?: string;
}

export interface Counterparty {
  id: string;
  name: string;
  managerId?: string;
  managerName?: string;
  region?: string;
  segment?: string;
}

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
  status: 'draft' | 'confirmed' | 'adjusted';
  comment: string;
  probability?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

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