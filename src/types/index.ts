export interface Product {
  id: string;
  name: string;
  code: string;
  type: string;
  class: string;
  price: number;
}

export interface Counterparty {
  id: string;
  name: string;
  managerId: string;
  managerName: string;
  region: string;
}

export interface ForecastItem {
  id: string;
  date: string;
  productId: string;
  productName: string;
  productCode: string;
  counterpartyId: string;
  counterpartyName: string;
  managerId: string;
  managerName: string;
  quantity: number;
  price: number;
  revenue: number;
  status: 'draft' | 'confirmed';
  createdAt: string;
}