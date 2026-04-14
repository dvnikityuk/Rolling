# Инструкция: Как опубликовать проект на GitHub БЕЗ терминала

## Подготовка: что у вас есть

Все файлы проекта находятся в папке `upload/`. Следующие файлы уже созданы для публикации:

```
upload/
├── .gitignore          ✅ готов
├── .env.example        ✅ готов
├── LICENSE             ✅ готов (MIT)
├── README.md           ✅ готов (полное описание)
├── index.html
├── main.tsx
├── index.css
├── App.tsx
├── types.ts
├── vite.config.ts
├── tsconfig.json
├── package.json
├── package-lock.json
├── config/
│   └── firebase.ts
├── utils/
│   └── helpers.ts
├── data/
│   └── demo.ts
└── services/
    └── firebaseService.ts
```

---

## Способ 1: Через сайт GitHub (полностью без терминала)

### Шаг 1. Создайте репозиторий на GitHub

1. Откройте https://github.com в браузере
2. Войдите в свой аккаунт (или зарегистрируйтесь)
3. Нажмите **«+»** (правый верхний угол) → **«New repository»**
4. Заполните:
   - **Repository name**: `salesforecast`
   - **Description**: `Скользящий прогноз продаж — React + Vite + Tailwind CSS + Firebase`
   - **Visibility**: Public
   - ⚠️ **НЕ ставьте галочку** «Add a README file»
   - ⚠️ **НЕ выбирайте** .gitignore или license (они уже есть в проекте)
5. Нажмите **«Create repository»**

### Шаг 2. Загрузите файлы

1. На странице нового пустого репозитория нажмите кнопку **«uploading an existing file»**
2. Откройте папку с проектом на компьютере
3. **Перетащите все файлы** из папки проекта в область загрузки на GitHub:
   - Перетащите файлы: `index.html`, `main.tsx`, `index.css`, `App.tsx`, `types.ts`, `vite.config.ts`, `tsconfig.json`, `package.json`, `package-lock.json`, `.gitignore`, `.env.example`, `LICENSE`, `README.md`
   - Создайте папку `config` и перетащите в неё `firebase.ts`
   - Создайте папку `utils` и перетащите в неё `helpers.ts`
   - Создайте папку `data` и перетащите в неё `demo.ts`
   - Создайте папку `services` и перетащите в неё `firebaseService.ts`
4. В поле **«Commit message»** напишите: `Initial commit`
5. Нажмите зелёную кнопку **«Commit changes»**

### Шаг 3. Готово!

Ваш проект опубликован на `https://github.com/ваш-username/salesforecast`

---

## Способ 2: Через GitHub Desktop (без командной строки)

### Шаг 1. Установите GitHub Desktop

1. Скачайте с https://desktop.github.com
2. Установите и войдите в свой GitHub-аккаунт

### Шаг 2. Создайте репозиторий на GitHub

1. На сайте GitHub: **«+»** → **«New repository»**
2. Repository name: `salesforecast`
3. Description: `Скользящий прогноз продаж — React + Vite + Tailwind CSS + Firebase`
4. Public
5. **Без** README, .gitignore, license
6. **«Create repository»**

### Шаг 3. Клонируйте и добавляйте файлы

1. В GitHub Desktop: **File → Clone repository**
2. Выберите `salesforecast` из списка → выберите папку для克隆ирования
3. Откройте папку клонированного репозитория в проводнике
4. **Скопируйте все файлы проекта** в эту папку (заменив файл README и .gitignore, которые создал GitHub)
5. Вернитесь в GitHub Desktop — вы увидите все файлы в разделе **Changes**
6. В поле **Summary** напишите: `Initial commit`
7. Нажмите кнопку **«Commit to main»**
8. Нажмите кнопку **«Push origin»** (или **«Publish repository»** при первом пуше)

---

## Что делать после публикации

### Добавьте Topics (теги) на GitHub

Зайдите на страницу репозитория → нажмите **шестерёнку** (About) справа:
- **Topics**: `react`, `vite`, `tailwindcss`, `firebase`, `typescript`, `sales-forecast`, `forecasting`, `dashboard`, `metal-trading`
- Нажмите **«Save changes»**

### Включите GitHub Pages (опционально)

Если хотите разместить демо-версию:
1. Settings → Pages
2. Source: **Deploy from a branch**
3. Branch: `main` / `/ (root)`
4. Нажмите **Save**
5. Через 1-2 минуты сайт будет доступен по адресу `https://ваш-username.github.io/salesforecast/`

> ⚠️ Для GitHub Pages нужно добавить `base: '/salesforecast/'` в `vite.config.ts`

### Добавьте описание в About

На странице репозитория нажмите на шестерёнку (About):
- Website: (если деплойнули) ссылка на ваш сайт
- Topics: перечисленные выше теги
- ✅ Поставьте галочки: **Releases**, **Packages**

---

## Проверка

После публикации убедитесь, что:
1. ✅ Все файлы видны в репозитории на GitHub
2. ✅ README.md отображается красиво на главной странице репозитория
3. ✅ `.gitignore` на месте (файл `node_modules` не попал в репозиторий)
4. ✅ `.env.example` на месте (а `.env` — нет, он в .gitignore)
