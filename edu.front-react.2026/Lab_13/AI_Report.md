# AI_REPORT lab_13.1

## 1. Информация о использовании AI
- Инструмент: Copilot / GitHub, Gemini / Google AI Studio
- Дата: 11.04.2026

## 2. Конкретные промпты

### Промпт 1:
"Подскажи пошагово, как в Expo + TypeScript настроить Stack Navigation для экранов Home, Profile и Settings: какие типы объявить в navigation/types.ts и как правильно передать userId через route params?"

Что получил: AI сформировал структуру Expo-проекта, добавил экраны Home/Profile/Settings, настроил переходы и типизацию маршрутов через RootStackParamList.

### Промпт 2:
"Проверь реализацию Lab_13.1 по чек-листу задания: корректность NavigationContainer, Stack.Screen, типизацию navigation/route и работу переходов между экранами без TS-ошибок."

Что получил: AI проверил типизацию навигации, корректность передачи параметра userId и соответствие структуры файлов требованиям лабораторной.

## 3. Модификация и проверка
- Создан отдельный проект Lab_13/lab_13.1.
- Реализован App.tsx с NavigationContainer и createNativeStackNavigator.
- Добавлены экраны HomeScreen, ProfileScreen, SettingsScreen.
- Добавлен файл src/navigation/types.ts с типами RootStackParamList.
- Выполнена проверка TypeScript: tsc --noEmit.

## 4. Что узнал
1. Как настраивается базовый Stack Navigator в React Native.
2. Как передавать параметры маршрута между экранами через navigate.
3. Как типизировать route params и navigation в TypeScript.
4. Почему createNativeStackNavigator предпочтителен для производительности.

## 5. Процент использования
5 - 10% (AI помог только с идеями/объяснениями)

# AI_REPORT lab_13.2

## 1. Информация о использовании AI
- Инструмент: Copilot / GitHub, Gemini / Google AI Studio
- Дата: 11.04.2026

## 2. Конкретные промпты

### Промпт 1:
"Объясни, как собрать Bottom Tab Navigation с вкладками Home/Search/Notifications/Profile и вложенными Stack Navigator внутри каждой вкладки; покажи, где лучше вынести типы и конфиг таб-бара."

Что получил: AI настроил Tab.Navigator с четырьмя вкладками, добавил Ionicons и badge для Notifications.

### Промпт 2:
"Проверь связку Tab + Stack в Lab_13.2: корректные имена роутов, типобезопасность TabParamList/RootStackParamList, иконки Ionicons и badge для вкладки Notifications."

Что получил: AI создал AppNavigator с вложенными Stack.Navigator, добавил файлы типов навигации и подключил новые экраны Search/Notifications.

## 3. Модификация и проверка
- Создан отдельный проект Lab_13/lab_13.2.
- Добавлены AppNavigator.tsx и обновленные navigation types.
- Реализованы экраны SearchScreen и NotificationsScreen.
- Подключены Home/Profile/Settings внутри вложенных стеков.
- Выполнена проверка TypeScript: tsc --noEmit.

## 4. Что узнал
1. Как комбинировать Tab.Navigator и Stack.Navigator в одном приложении.
2. Как добавлять tabBarIcon через @expo/vector-icons.
3. Как реализовывать badge в иконке вкладки и mark-as-read логику уведомлений.
4. Как поддерживать типобезопасность в сложной навигации с несколькими навигаторами.

## 5. Процент использования
5 - 10% (AI помог только с идеями/объяснениями)
