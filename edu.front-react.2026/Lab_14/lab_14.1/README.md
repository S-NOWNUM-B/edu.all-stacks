# Lab 14.1: Performant Infinite List with FlatList

## Student Information
- **Name:** Stanislav Mamaev
- **Date:** 22.04.2026

## Project Description
Реализация оптимизированного списка контактов с использованием FlatList для обеспечения производительности при отображении больших объемов данных.

## Implementation Details

### Files Structure
```
lab_14.1/
├── App.tsx
├── src/
│   ├── types.ts
│   ├── utils/
│   │   └── mockData.ts
│   └── screens/
│       └── ContactsScreen.tsx
```

### Key Features
1. **FlatList Virtualization**: Использование FlatList вместо ScrollView для эффективного рендеринга больших списков
2. **Performance Optimization**: 
   - `useCallback` для мемоизации функций рендеринга
   - `getItemLayout` для фиксированной высоты элементов
   - `keyExtractor` для стабильных ключей
3. **Pull-to-Refresh**: Реализация обновления данных через RefreshControl
4. **Custom Components**: Разделители, заголовок списка
5. **Batch Rendering**: Настройка параметров `initialNumToRender`, `maxToRenderPerBatch`, `windowSize`

### Technologies Used
- React Native
- TypeScript
- Expo
- FlatList API

## Running the Project
```bash
cd lab_14.1
npm install
npm start
```

## Performance Considerations
- Fixed item height (80px) для оптимизации расчетов
- `removeClippedSubviews={true}` для удаления невидимых элементов
- Мемоизация всех callback функций
- Оптимизированные параметры рендеринга
