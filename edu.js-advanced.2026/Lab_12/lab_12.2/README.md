# Lab 12.2: Nested Namespacing and Library Development

## Обзор
В данной части лабораторной работы создана полная библиотека утилит MyApp с иерархической структурой namespace и системой плагинов, демонстрирующая профессиональную архитектуру для масштабируемых приложений.

## Цель работы
Освоить паттерны nested namespacing для построения крупномасштабных приложений, создать полную библиотеку утилит с иерархическими namespace и системой плагинов.

## Структура файлов в lab_12.2:
* `namespace/core.js` — Основа namespace с функцией namespace() и core объектом
* `namespace/utils.js` — Вложенные утилиты (array, string, date, number)
* `namespace/plugins.js` — Система плагинов с namespace injection (storage, validation, router)
* `index.html` — Демонстрационная страница со всеми namespace и интерактивным тестированием

## Ключевые компоненты

### Core Namespace (namespace/core.js)
- Глобальная переменная MyApp как корневой namespace
- Функция `namespace()` для создания иерархических структур
- Автоматическое создание вложенных объектов
- Информация о версии и имени библиотеки

### Utils Namespace (namespace/utils.js)
Четыре категории утилит:

**Array utilities:**
- `unique()` — удаление дубликатов
- `compact()` — удаление falsy значений
- `difference()` — разница между массивами
- `chunk()` — разбиение на части
- `shuffle()` — случайное перемешивание

**String utilities:**
- `capitalize()` — первая буква заглавная
- `titleize()` — каждое слово с заглавной
- `slugify()` — создание URL-friendly строк
- `truncate()` — обрезка с суффиксом
- `template()` — шаблонизация {{key}}

**Date utilities:**
- `format()` — форматирование дат (YYYY-MM-DD HH:mm:ss)
- `isToday()` — проверка на сегодняшнюю дату
- `daysDiff()` — разница в днях между датами

**Number utilities:**
- `random()` — случайное число в диапазоне
- `clamp()` — ограничение значения
- `format()` — форматирование с разделителями тысяч

### Plugins Namespace (namespace/plugins.js)
Три плагина с namespace injection:

**Storage Plugin:**
- LocalStorage обертка с JSON сериализацией
- Методы: set, get, remove, clear
- Обработка ошибок и fallback

**Validation Plugin:**
- Набор правил валидации (email, url, phone, zip)
- Функция `validate()` с поддержкой required, pattern, minLength, maxLength
- Возврат объекта с valid флагом и массивом ошибок

**Router Plugin:**
- Простой клиентский роутер с параметрами
- Поддержка динамических сегментов (:id, :action)
- Методы: addRoute, navigate, getCurrent

**Plugin Registration:**
- Функция `register()` для динамического расширения namespace
- Автоматическое создание вложенных структур

## Иерархия namespace

```
MyApp (v2.0.0)
├── core
│   ├── version: "2.0.0"
│   └── name: "MyApp Library"
├── namespace()
├── utils
│   ├── array (unique, compact, difference, chunk, shuffle)
│   ├── string (capitalize, titleize, slugify, truncate, template)
│   ├── date (format, isToday, daysDiff)
│   └── number (random, clamp, format)
└── plugins
    ├── storage.local (set, get, remove, clear)
    ├── validation (rules, validate)
    ├── router (addRoute, navigate, getCurrent)
    └── register()
```

## Реализованные паттерны

### 1. Single Global Variable
```javascript
var MyApp = typeof MyApp === 'undefined' ? {} : MyApp;
```

### 2. Nested Namespacing
```javascript
MyApp.namespace('utils.array');
MyApp.namespace('plugins.storage');
```

### 3. IIFE для изоляции scope
```javascript
(function () {
    'use strict';
    // Приватный scope
})();
```

### 4. Namespace Injection
```javascript
MyApp.plugins.register('plugins.custom', {
    method: function() {}
});
```

### 5. Revealing Module Pattern
```javascript
MyApp.plugins.router = (function () {
    var routes = []; // приватная переменная
    
    return {
        addRoute: addRoute, // публичный API
        navigate: navigate
    };
})();
```

## Архитектурные преимущества
- Иерархическая организация кода
- Предотвращение конфликтов глобальных переменных
- Расширяемость через namespace injection
- Инкапсуляция через IIFE
- Модульная структура для больших приложений
- Простая система плагинов

## Тестирование
Откройте `index.html` в браузере для интерактивного тестирования всех утилит и плагинов:
- Array, String, Date, Number utilities
- Storage plugin (LocalStorage)
- Validation plugin (email, phone)
- Router plugin (динамические маршруты)
- Custom plugin registration

## Расширение библиотеки
Для добавления нового плагина:
```javascript
MyApp.plugins.register('plugins.myPlugin', {
    method1: function() {},
    method2: function() {}
});
```

---
*Исполнитель: Мамаев Станислав*  
*Дата: 22.04.2026*
