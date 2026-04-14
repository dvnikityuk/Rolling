// ==================== Конфигурация Firebase ====================

/**
 * Проверяет, все ли переменные окружения для Firebase заданы.
 * Если хотя бы одна отсутствует — Firebase не подключён, приложение
 * работает в демо-режиме (только localStorage).
 */
export function isFirebaseConfigured(): boolean {
  const required = [
    import.meta.env.VITE_FIREBASE_API_KEY,
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    import.meta.env.VITE_FIREBASE_PROJECT_ID,
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    import.meta.env.VITE_FIREBASE_APP_ID,
  ];
  return required.every((v) => typeof v === 'string' && v.length > 0);
}

/**
 * Конфигурация Firebase для инициализации.
 * Вызывайте только после проверки isFirebaseConfigured() === true.
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
