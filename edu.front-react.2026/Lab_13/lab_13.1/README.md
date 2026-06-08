# Lab 13.1: Stack Navigation в React Native

## Обзор
Данная лабораторная работа посвящена настройке стековой навигации в мобильном приложении на React Native/Expo. Реализованы переходы между экранами Home, Profile и Settings с передачей параметров маршрута.

## Цель работы
Освоить базовые принципы React Navigation: настройку NavigationContainer, создание Stack.Navigator, типизацию маршрутов и передачу route params между экранами.

## Структура проекта в src:
Логика приложения разделена на экраны и навигационные типы:
*   App.tsx - корневой файл приложения, настройка NavigationContainer и Stack.Navigator.
*   src/navigation/types.ts - типы маршрутов RootStackParamList.
*   src/screens/HomeScreen.tsx - главный экран с кнопками перехода на Profile и Settings.
*   src/screens/ProfileScreen.tsx - экран профиля с чтением параметра userId из route.params.
*   src/screens/SettingsScreen.tsx - экран настроек с интерактивными переключателями.

## Реализованные задачи
1.  Настроен NavigationContainer и createNativeStackNavigator в App.tsx.
2.  Реализованы экраны Home, Profile и Settings с единым стилем Header.
3.  Добавлена передача параметра userId при navigation.navigate('Profile', { userId: '123' }).
4.  Сохранена строгая TypeScript-типизация маршрутов через RootStackParamList.

## Инструкция по запуску
1. Установите зависимости: npm install
2. Запустите проект: npx expo start -c
3. Откройте приложение в Expo Go или эмуляторе.
4. На экране Home проверьте переходы: View Profile и Settings.

---
*Исполнитель: Мамаев Станислав*
*Дата: 11.04.2026*
