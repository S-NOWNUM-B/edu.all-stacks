"use client";

import React from "react";
import { motion } from "framer-motion";
import { 
  Rocket,
  FileText,
  CheckCircle2,
  XCircle,
  DollarSign,
  Clock,
  Globe,
  Mail,
  Send,
  Shield,
  Target,
  Database
} from "lucide-react";

const projectTypes = [
  {
    icon: Rocket,
    title: "MVP стартапов",
    description: "Быстрая разработка минимально жизнеспособного продукта для валидации бизнес-идеи"
  },
  {
    icon: Shield,
    title: "Личные кабинеты и админ-панели",
    description: "Удобные интерфейсы для управления данными и контентом"
  },
  {
    icon: Target,
    title: "Лендинги и корпоративные сайты",
    description: "Современные web-сайты с акцентом на UX и конверсию"
  },
  {
    icon: Database,
    title: "Внутренние CRM/дашборды",
    description: "Системы для автоматизации бизнес-процессов компании"
  },
];

const workProcess = [
  {
    step: "01",
    title: "Заявка",
    description: "Напишите мне на почту или в любой удобный мессенджер — расскажите о задаче, желаемых сроках и примерном бюджете, и мы обсудим детали."
  },
  {
    step: "02",
    title: "Созвон и бриф",
    description: "Уточняем цели проекта, целевую аудиторию, функционал, сроки и обсуждаем возможные риски"
  },
  {
    step: "03",
    title: "Оценка и предложение",
    description: "Отправляю документ с описанием работ, этапов, детальных сроков и стоимости проекта"
  },
  {
    step: "04",
    title: "Разработка по этапам",
    description: "Дизайн/прототип → Фронтенд → Бэкенд → Тестирование → Деплой и запуск"
  },
  {
    step: "05",
    title: "Поддержка после запуска",
    description: "Фикс-пакет по багам в течение трёх дней, возможность заказать дальнейшую поддержку"
  }
];

const pricingInfo = [
  {
    icon: DollarSign,
    title: "Диапазон бюджета",
    value: "От 25 000 ₸",
    description: "Минимальная стоимость проекта. Итоговая цена зависит от объема и сложности задач"
  },
  {
    icon: CheckCircle2,
    title: "Оплата",
    value: "50% предоплата",
    description: "Оставшиеся 50% после завершения. Возможны поэтапные платежи для крупных проектов"
  },
  {
    icon: Clock,
    title: "Сроки",
    value: "От 3 дней до 3 месяцев",
    description: "Экспресс-задачи за 3-5 дней, MVP за 2-4 недели, комплексные проекты до 3 месяцев"
  },
  {
    icon: Globe,
    title: "Часовой пояс",
    value: "GMT+6 (Казахстан)",
    description: "Рабочие часы 10:00-19:00 по времени Алматы для созвонов и коммуникации"
  }
];

const includedServices = [
  "Разработка frontend и backend частей",
  "Базовое тестирование и отладка",
  "Деплой на хостинг (Render, Vercel)",
