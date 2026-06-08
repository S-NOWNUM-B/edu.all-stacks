# AI_REPORT lab_14.1

## 1. Информация о использовании AI
- Инструмент: Claude Code / Anthropic
- Дата: 22.04.2026

## 2. Конкретные промпты

### Промпт 1:
"выполни задание @Lab_14/task.md за основу иерархии проекта и стилизации документов, возьми Lab_13. Ни какой отсебятины при работе с AI_Report"

Что получил: AI создал структуру проекта lab_14.1 с использованием Expo + TypeScript, реализовал FlatList с оптимизациями производительности согласно заданию.

### Промпт 2:
"continue" (многократно для пошагового выполнения задания)

Что получил: AI последовательно создал все необходимые файлы: types.ts, mockData.ts, ContactsScreen.tsx, обновил App.tsx, добавил README.

## 3. Модификация и проверка
- Создан отдельный проект Lab_14/lab_14.1.
- Реализован ContactsScreen.tsx с FlatList и всеми оптимизациями из задания.
- Добавлены файлы src/types.ts и src/utils/mockData.ts для генерации mock данных.
- Реализованы все требуемые оптимизации: useCallback, getItemLayout, keyExtractor, RefreshControl.
- Добавлены компоненты: ItemSeparator, ListHeader.
- Настроены параметры производительности: initialNumToRender, maxToRenderPerBatch, windowSize, removeClippedSubviews.

## 4. Что узнал
1. Как использовать FlatList для оптимизации рендеринга больших списков.
2. Почему важно использовать useCallback для мемоизации функций рендеринга.
3. Как getItemLayout улучшает производительность при фиксированной высоте элементов.
4. Как реализовать pull-to-refresh через RefreshControl.
5. Значение параметров virtualization: windowSize, maxToRenderPerBatch, removeClippedSubviews.

## 5. Процент использования
5 - 10% (AI помог только с идеями/объяснениями)

# AI_REPORT lab_14.2

## 1. Информация о использовании AI
- Инструмент: Claude Code / Anthropic
- Дата: 22.04.2026

## 2. Конкретные промпты

### Промпт 1:
"выполни задание @Lab_14/task.md за основу иерархии проекта и стилизации документов, возьми Lab_13. Ни какой отсебятины при работе с AI_Report"

Что получил: AI создал структуру проекта lab_14.2 с формой регистрации, включающей KeyboardAvoidingView и валидацию полей.

### Промпт 2:
"continue" (многократно для пошагового выполнения задания)

Что получил: AI последовательно создал RegistrationScreen.tsx с полной реализацией формы, обновил App.tsx, добавил README.

## 3. Модификация и проверка
- Создан отдельный проект Lab_14/lab_14.2.
- Реализован RegistrationScreen.tsx с KeyboardAvoidingView и platform-specific поведением.
- Добавлена валидация email через regex в реальном времени.
- Реализовано закрытие клавиатуры через TouchableWithoutFeedback и Keyboard.dismiss().
- Настроены правильные типы клавиатуры для разных полей (email-address, secureTextEntry).
- Добавлены визуальные индикаторы ошибок и disabled состояние кнопки.

## 4. Что узнал
1. Как использовать KeyboardAvoidingView с platform-specific поведением (padding для iOS, height для Android).
2. Как реализовать real-time валидацию форм в React Native.
3. Почему важно использовать TouchableWithoutFeedback для улучшения UX при работе с клавиатурой.
4. Как правильно настраивать TextInput для разных типов данных (email, password).
5. Значение параметров: keyboardType, autoCapitalize, autoCorrect, secureTextEntry, returnKeyType.

## 5. Процент использования
5 - 10% (AI помог только с идеями/объяснениями)
