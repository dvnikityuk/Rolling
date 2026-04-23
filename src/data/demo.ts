// ==================== Демо-данные ====================

import type { User, Product, Counterparty, ForecastItem } from '../types';
import { getNextMonths, generateId } from '../utils/helpers';

// ==================== Пользователи ====================

export const demoUsers: User[] = [
  {
    id: 'demo-admin-1',
    name: 'Алексей Петров',
    email: 'admin@salesforecast.demo',
    role: 'admin',
    createdAt: new Date('2025-01-15'),
  },
  {
    id: 'demo-mgr-1',
    name: 'Мария Иванова',
    email: 'maria@salesforecast.demo',
    role: 'manager',
    createdAt: new Date('2025-02-01'),
  },
  {
    id: 'demo-mgr-2',
    name: 'Дмитрий Козлов',
    email: 'dmitry@salesforecast.demo',
    role: 'manager',
    createdAt: new Date('2025-02-10'),
  },
];

// ==================== Товары ====================

export const demoProducts: Product[] = [
  { id: 'prod-1', name: 'Арматура А500С 12мм', code: 'ARM-12', type: 'Арматура', class: 'Металлопрокат', price: 52000 },
  { id: 'prod-2', name: 'Арматура А500С 16мм', code: 'ARM-16', type: 'Арматура', class: 'Металлопрокат', price: 55000 },
  { id: 'prod-3', name: 'Арматура А500С 20мм', code: 'ARM-20', type: 'Арматура', class: 'Металлопрокат', price: 58000 },
  { id: 'prod-4', name: 'Балка двутавровая 20Б1', code: 'BLK-20', type: 'Балки', class: 'Фасонный прокат', price: 62000 },
  { id: 'prod-5', name: 'Швеллер 16П', code: 'SHV-16', type: 'Швеллер', class: 'Фасонный прокат', price: 51000 },
  { id: 'prod-6', name: 'Лист горячекатаный 8мм', code: 'LST-8', type: 'Лист', class: 'Листовой прокат', price: 48000 },
  { id: 'prod-7', name: 'Лист холоднокатаный 2мм', code: 'LST-C-2', type: 'Лист', class: 'Листовой прокат', price: 55000 },
  { id: 'prod-8', name: 'Труба профильная 40x40x3', code: 'TRB-40', type: 'Трубы', class: 'Трубный прокат', price: 67000 },
  { id: 'prod-9', name: 'Труба ВГП 57x3.5', code: 'TRB-57', type: 'Трубы', class: 'Трубный прокат', price: 59000 },
  { id: 'prod-10', name: 'Круг стальной 25мм', code: 'CRK-25', type: 'Круг', class: 'Сортовой прокат', price: 49000 },
  { id: 'prod-11', name: 'Проволока ВР-1 6мм', code: 'PRV-6', type: 'Проволока', class: 'Метизы', price: 42000 },
  { id: 'prod-12', name: 'Сетка сварная 100x100x4', code: 'SET-100', type: 'Сетка', class: 'Метизы', price: 38000 },
];

// ==================== Контрагенты ====================

export const demoCounterparties: Counterparty[] = [
  { id: 'cp-1', name: 'ООО СтройМастер', managerId: 'demo-mgr-1', managerName: 'Мария Иванова', region: 'Москва', segment: 'B2B' },
  { id: 'cp-2', name: 'АО ИнжСтрой', managerId: 'demo-mgr-1', managerName: 'Мария Иванова', region: 'Москва', segment: 'B2B' },
  { id: 'cp-3', name: 'ООО РегионМет', managerId: 'demo-mgr-2', managerName: 'Дмитрий Козлов', region: 'Санкт-Петербург', segment: 'B2B' },
  { id: 'cp-4', name: 'Завод Железобетон', managerId: 'demo-mgr-2', managerName: 'Дмитрий Козлов', region: 'Нижний Новгород', segment: 'Производство' },
  { id: 'cp-5', name: 'ООО ТрансСтрой', managerId: 'demo-mgr-1', managerName: 'Мария Иванова', region: 'Казань', segment: 'B2B' },
  { id: 'cp-6', name: 'ИП Сидоров К.А.', managerId: 'demo-mgr-2', managerName: 'Дмитрий Козлов', region: 'Екатеринбург', segment: 'Розница' },
  { id: 'cp-7', name: 'ООО МеталлСервис', managerId: 'demo-mgr-1', managerName: 'Мария Иванова', region: 'Москва', segment: 'Дистрибуция' },
  { id: 'cp-8', name: 'АО Девелопмент-Юг', managerId: 'demo-mgr-2', managerName: 'Дмитрий Козлов', region: 'Краснодар', segment: 'B2B' },
];

// ==================== Генерация прогнозов ====================

/**
 * Генерирует демо-прогнозы на следующие 3 месяца для всех контрагентов
 */
export function generateDemoForecasts(): ForecastItem[] {
  const months = getNextMonths(3);
  const forecasts: ForecastItem[] = [];

  // Связи контрагент -> товары (какие товары заказывает каждый контрагент)
  const cpProducts: Record<string, string[]> = {
    'cp-1': ['prod-1', 'prod-3', 'prod-6', 'prod-8'],
    'cp-2': ['prod-4', 'prod-5', 'prod-10'],
    'cp-3': ['prod-2', 'prod-6', 'prod-9'],
    'cp-4': ['prod-1', 'prod-11', 'prod-12'],
    'cp-5': ['prod-4', 'prod-5', 'prod-7', 'prod-8'],
    'cp-6': ['prod-2', 'prod-10'],
    'cp-7': ['prod-1', 'prod-2', 'prod-3', 'prod-6', 'prod-7'],
    'cp-8': ['prod-4', 'prod-8', 'prod-9'],
  };

  // Базовые количества (вариативность по месяцам)
  const baseQtys: Record<string, number[]> = {
    'prod-1': [80, 120, 100],
    'prod-2': [50, 60, 45],
    'prod-3': [30, 40, 35],
    'prod-4': [20, 25, 22],
    'prod-5': [40, 35, 50],
    'prod-6': [60, 80, 70],
    'prod-7': [45, 50, 40],
    'prod-8': [100, 120, 90],
    'prod-9': [35, 45, 30],
    'prod-10': [55, 40, 60],
    'prod-11': [200, 250, 180],
    'prod-12': [150, 180, 160],
  };

  const statuses: Array<'draft' | 'adjusted' | 'confirmed'> = ['draft', 'adjusted', 'confirmed'];
  const now = new Date();

  for (const cp of demoCounterparties) {
    const productIds = cpProducts[cp.id] || [];
    for (const prodId of productIds) {
      const prod = demoProducts.find(p => p.id === prodId);
      if (!prod) continue;

      for (let mi = 0; mi < months.length; mi++) {
        const baseQty = baseQtys[prodId] || [50, 50, 50];
        // Добавляем случайное отклонение +-20%
        const variation = 0.8 + Math.random() * 0.4;
        const qty = Math.round(baseQty[mi % baseQty.length] * variation);
        const price = prod.price * (0.95 + Math.random() * 0.1); // цена +-5%
        const revenue = Math.round(qty * price);

        // Статус: чаще draft, иногда confirmed/adjusted
        const statusRoll = Math.random();
        const status = statusRoll < 0.5 ? 'draft' : statusRoll < 0.8 ? 'adjusted' : 'confirmed';

        forecasts.push({
          id: generateId(),
          date: `${months[mi]}-${15 - mi * 3}`, // разная дата в месяце
          productId: prod.id,
          productName: prod.name,
          productCode: prod.code,
          productType: prod.type || '',
          productClass: prod.class || '',
          counterpartyId: cp.id,
          counterpartyName: cp.name,
          managerId: cp.managerId || '',
          managerName: cp.managerName || '',
          quantity: qty,
          price: Math.round(price),
          revenue,
          status,
          comment: '',
          createdAt: new Date(now.getTime() - Math.random() * 7 * 86400000),
          updatedAt: new Date(now.getTime() - Math.random() * 2 * 86400000),
        });
      }
    }
  }

  return forecasts;
}
