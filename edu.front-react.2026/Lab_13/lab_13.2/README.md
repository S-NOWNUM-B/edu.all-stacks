# Lab 13.2: Bottom Tab Navigation в React Native

## Обзор
В данной лабораторной работе реализована нижняя tab-навигация с вложенными stack-навигациями. Приложение содержит вкладки Home, Search, Notifications и Profile, а также экран Settings.

## Цель работы
Освоить настройку createBottomTabNavigator, подключение иконок через @expo/vector-icons, интеграцию Tab и Stack навигаторов, а также типизацию комбинированной навигации в TypeScript.

## Структура проекта в src:
Логика приложения разделена по навигации и экранам:
*   App.tsx - точка входа, подключение AppNavigator.
*   src/navigation/AppNavigator.tsx - конфигурация Tab.Navigator и вложенных Stack.Navigator.
*   src/navigation/types.ts - типы RootStackParamList и TabParamList.
*   src/screens/HomeScreen.tsx - стартовый экран вкладки Home.
*   src/screens/SearchScreen.tsx - экран поиска с мок-результатами и recent searches.
*   src/screens/NotificationsScreen.tsx - экран уведомлений с badge-логикой и mark as read.
*   src/screens/ProfileScreen.tsx - экран профиля пользователя.
*   src/screens/SettingsScreen.tsx - экран настроек.

## Реализованные задачи
1.  Настроен Tab.Navigator с вкладками Home, Search, Notifications и Profile.
2.  Добавлены иконки вкладок через Ionicons и badge для Notifications.
3.  В каждой вкладке подключен собственный Stack.Navigator.
4.  Реализованы экраны Search и Notifications согласно требованиям лабораторной.
5.  Добавлена типизация маршрутов для stack и tabs через TypeScript.

## Инструкция по запуску
1. Установите зависимости: npm install
2. Запустите проект: npx expo start -c
3. Откройте приложение в Expo Go или эмуляторе.
4. Проверьте переключение вкладок и переходы внутри стеков.

---
*Исполнитель: Мамаев Станислав*
*Дата: 11.04.2026*
