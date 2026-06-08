# Lab 12.1: Module Systems and Namespace Injection

## Обзор
В данной части лабораторной работы реализованы различные модульные системы JavaScript (AMD, CommonJS, UMD) с паттернами namespace injection для организации кода и обеспечения совместимости между различными окружениями.

## Цель работы
Освоить классические модульные форматы JavaScript и паттерны namespace injection для построения масштабируемых приложений и работы с кодом третьих сторон.

## Структура файлов в lab_12.1:
* `modules/amd/MyLib.js` — AMD модуль с namespace injection, использующий define() и require()
* `modules/commonjs/MyLib.js` — CommonJS модуль с module.exports и полным набором утилит
* `modules/umd/MyLib.js` — UMD обертка для универсальной совместимости (браузер + Node.js)
* `index.html` — Демонстрационная страница с тестированием всех модульных версий

## Ключевые компоненты

### AMD Module (modules/amd/MyLib.js)
- Использует `define()` для определения модуля
- Асинхронная загрузка зависимостей (jQuery, Underscore)
- Namespace injection для расширения существующих пространств имен
- Утилиты для работы с массивами, строками и DOM

### CommonJS Module (modules/commonjs/MyLib.js)
- Синхронная загрузка через `require()`
- Экспорт через `module.exports`
- Расширенный набор утилит: array, string, object, dom
- Методы группировки, chunking, deep cloning

### UMD Module (modules/umd/MyLib.js)
- Универсальная совместимость: AMD + CommonJS + глобальные переменные
- Автоматическое определение окружения
- Fallback на нативные методы при отсутствии зависимостей
- EventEmitter для работы с событиями

## Реализованные паттерны

### Namespace Injection
```javascript
MyLib.namespace = function (ns) {
    var parts = ns.split('.');
    var parent = MyLib;
    
    if (parts[0] === 'MyLib') {
        parts = parts.slice(1);
    }
    
    for (var i = 0; i < parts.length; i++) {
        if (!parent[parts[i]]) {
            parent[parts[i]] = {};
        }
        parent = parent[parts[i]];
    }
    
    return parent;
};
```

### Иерархия namespace
```
MyLib
├── utils
│   ├── array (unique, flatten, groupBy, chunk)
│   ├── string (capitalize, slugify, template)
│   └── object (pick, omit, deepClone, merge)
├── dom
│   └── element (create, get, getAll)
└── events
    └── EventEmitter (on, off, emit)
```

## Сравнение модульных систем

| Особенность | AMD | CommonJS | UMD |
|------------|-----|----------|-----|
| Окружение | Браузер | Node.js | Оба |
| Загрузка | Асинхронная | Синхронная | Адаптивная |
| Синтаксис | define(), require() | require(), module.exports | IIFE обертка |
| Зависимости | В define() | В начале файла | Feature detection |

## Архитектурные преимущества
- Модульность и переиспользование кода
- Изоляция scope через IIFE
- Расширяемость через namespace injection
- Совместимость с различными окружениями (UMD)
- Предотвращение конфликтов глобальных переменных

## Тестирование
Откройте `index.html` в браузере для интерактивного тестирования:
- Array utilities (unique, flatten)
- String utilities (capitalize, template)
- Object utilities (merge)
- DOM utilities (create elements)
- EventEmitter (on, off, emit)

---
*Исполнитель: Мамаев Станислав*  
*Дата: 22.04.2026*
