# Lab 14.2: Robust Registration Flow & Form Validations

## Student Information
- **Name:** Stanislav Mamaev
- **Date:** 22.04.2026

## Project Description
Реализация формы регистрации с валидацией полей и корректной обработкой виртуальной клавиатуры на мобильных устройствах.

## Implementation Details

### Files Structure
```
lab_14.2/
├── App.tsx
└── src/
    └── screens/
        └── RegistrationScreen.tsx
```

### Key Features
1. **Keyboard Avoidance**: 
   - `KeyboardAvoidingView` с platform-specific поведением
   - `TouchableWithoutFeedback` для закрытия клавиатуры при тапе вне полей
2. **Form Validation**:
   - Real-time email валидация через regex
   - Визуальная индикация ошибок
   - Disabled состояние кнопки при невалидных данных
3. **Input Configuration**:
   - `keyboardType="email-address"` для email поля
   - `secureTextEntry` для пароля
   - `autoCapitalize="none"` и `autoCorrect={false}` для email
   - `returnKeyType` для навигации между полями
4. **Platform-Specific Behavior**:
   - iOS: `behavior="padding"`
   - Android: `behavior="height"`

### Technologies Used
- React Native
- TypeScript
- Expo
- KeyboardAvoidingView API

## Running the Project
```bash
cd lab_14.2
npm install
npm start
```

## Form Validation Rules
- **Email**: Стандартная regex валидация формата email
- **Password**: Минимум 8 символов (визуальная подсказка)
- **Name**: Обязательное поле

## Keyboard Handling
- Автоматическая адаптация layout при появлении клавиатуры
- Закрытие клавиатуры при тапе вне полей ввода
- Platform-specific offset для iOS (64px)
