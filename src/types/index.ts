export type UserRole = 'admin' | 'manager';
export type ForecastStatus = 'draft' | 'submitted' | 'approved';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
}

export interface Product { id: string; code: string; name: string; class: string; price: number; }
export interface Counterparty { id: string; name: string; managerId: string; region: string; }

export interface ForecastItem {
  id: string; month: string; managerId: string; counterpartyId: string; productId: string;
  quantity: number; price: number; revenue: number; status: ForecastStatus;
}