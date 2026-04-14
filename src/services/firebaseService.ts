// ==================== Firebase Service ====================
//
// Слой абстракции над Firebase Auth + Firestore.
// Все функции асинхронные, возвращают Promise.
// Используется только при isFirebaseConfigured() === true.

import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type Unsubscribe,
  type User as FbUser,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
  getDoc,
  setDoc,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';

import { firebaseConfig, isFirebaseConfigured } from '../config/firebase';
import { generateId } from '../utils/helpers';
import type { User, Product, Counterparty, ForecastItem } from '../types';

// ==================== Инициализация ====================

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let authInstance: ReturnType<typeof getAuth> | null = null;

function ensureInitialized() {
  if (!app) {
    app = initializeApp(firebaseConfig);
  }
  if (!db) {
    db = getFirestore(app);
  }
  if (!authInstance) {
    authInstance = getAuth(app);
  }
}

// ==================== Вспомогательные функции ====================

/** Firestore Timestamp -> Date (или оставляет как есть для обычных полей) */
function toDate(val: unknown): Date {
  if (!val) return new Date();
  if (val instanceof Date) return val;
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    // Firebase Timestamp
    return new Date((val as { seconds: number; nanoseconds?: number }).seconds * 1000);
  }
  return new Date(val as string);
}

/** Десериализация документа Firestore в объект */
function docToData<T>(snap: { data: () => Record<string, unknown> | undefined; id: string }): T {
  const d = snap.data() || {};
  const result = { id: snap.id, ...d } as Record<string, unknown>;

  // Преобразуем даты
  const dateFields = ['createdAt', 'updatedAt'];
  for (const key of dateFields) {
    if (result[key]) {
      result[key] = toDate(result[key]);
    }
  }

  return result as unknown as T;
}

// ==================== Auth ====================

export async function fbSignIn(email: string, password: string): Promise<void> {
  ensureInitialized();
  if (!authInstance) throw new Error('Firebase Auth не инициализирован');
  await signInWithEmailAndPassword(authInstance, email, password);
}

export async function fbSignUp(email: string, password: string, name: string): Promise<void> {
  ensureInitialized();
  if (!authInstance || !db) throw new Error('Firebase не инициализирован');

  const cred = await createUserWithEmailAndPassword(authInstance, email, password);

  // Создаём профиль пользователя в Firestore
  await setDoc(doc(db, 'users', cred.user.uid), {
    name,
    email,
    role: 'manager', // первый пользователь всегда менеджер
    createdAt: serverTimestamp(),
  });
}

export async function fbSignOut(): Promise<void> {
  ensureInitialized();
  if (!authInstance) throw new Error('Firebase Auth не инициализирован');
  await signOut(authInstance);
}

export function fbOnAuthChange(callback: (user: FbUser | null) => void): Unsubscribe {
  ensureInitialized();
  if (!authInstance) throw new Error('Firebase Auth не инициализирован');
  return onAuthStateChanged(authInstance, callback);
}

export async function fbGetUserProfile(uid: string): Promise<User | null> {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return docToData<User>(snap);
}

// ==================== Подписки (Realtime) ====================

export function fbSubscribeUsers(setter: (users: User[]) => void): Unsubscribe {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  const q = query(collection(db, 'users'), orderBy('name'));
  return onSnapshot(q, (snap) => {
    setter(snap.docs.map((d) => docToData<User>(d)));
  });
}

export function fbSubscribeProducts(setter: (products: Product[]) => void): Unsubscribe {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  const q = query(collection(db, 'products'), orderBy('name'));
  return onSnapshot(q, (snap) => {
    setter(snap.docs.map((d) => docToData<Product>(d)));
  });
}

export function fbSubscribeCounterparties(setter: (cps: Counterparty[]) => void): Unsubscribe {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  const q = query(collection(db, 'counterparties'), orderBy('name'));
  return onSnapshot(q, (snap) => {
    setter(snap.docs.map((d) => docToData<Counterparty>(d)));
  });
}

export function fbSubscribeForecasts(setter: (forecasts: ForecastItem[]) => void): Unsubscribe {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  const q = query(collection(db, 'forecasts'), orderBy('date'));
  return onSnapshot(q, (snap) => {
    setter(snap.docs.map((d) => docToData<ForecastItem>(d)));
  });
}

// ==================== Products CRUD ====================

export async function fbAddProduct(data: Omit<Product, 'id'>): Promise<void> {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  const { id: _id, ...rest } = data as Product & { id?: string };
  await addDoc(collection(db, 'products'), rest);
}

export async function fbUpdateProduct(product: Product): Promise<void> {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  const { id, ...rest } = product;
  await updateDoc(doc(db, 'products', id), rest);
}

export async function fbDeleteProduct(id: string): Promise<void> {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  await deleteDoc(doc(db, 'products', id));
}

// ==================== Counterparties CRUD ====================

export async function fbAddCounterparty(data: Omit<Counterparty, 'id'>): Promise<void> {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  const { id: _id, ...rest } = data as Counterparty & { id?: string };
  await addDoc(collection(db, 'counterparties'), rest);
}

export async function fbUpdateCounterparty(cp: Counterparty): Promise<void> {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  const { id, ...rest } = cp;
  await updateDoc(doc(db, 'counterparties', id), rest);
}

export async function fbDeleteCounterparty(id: string): Promise<void> {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  await deleteDoc(doc(db, 'counterparties', id));
}

// ==================== Forecasts CRUD ====================

export async function fbAddForecast(data: Omit<ForecastItem, 'id'>): Promise<void> {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  const { id: _id, createdAt, updatedAt, ...rest } = data as ForecastItem & { id?: string };
  await addDoc(collection(db, 'forecasts'), {
    ...rest,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function fbUpdateForecast(item: ForecastItem): Promise<void> {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  const { id, createdAt, ...rest } = item;
  await updateDoc(doc(db, 'forecasts', id), {
    ...rest,
    updatedAt: serverTimestamp(),
  });
}

export async function fbDeleteForecast(id: string): Promise<void> {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  await deleteDoc(doc(db, 'forecasts', id));
}

export async function fbBatchImportForecasts(items: Omit<ForecastItem, 'id'>[]): Promise<void> {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  // Firestore batch ограничен 500 операциями
  const BATCH_SIZE = 400;
  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batch = writeBatch(db);
    const chunk = items.slice(i, i + BATCH_SIZE);
    for (const item of chunk) {
      const { id: _id, createdAt, updatedAt, ...rest } = item as ForecastItem & { id?: string };
      const ref = doc(collection(db, 'forecasts'));
      batch.set(ref, {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  }
}

// ==================== Users ====================

export async function fbUpdateUserRole(uid: string, role: 'admin' | 'manager'): Promise<void> {
  ensureInitialized();
  if (!db) throw new Error('Firestore не инициализирован');

  await updateDoc(doc(db, 'users', uid), { role });
}
