"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  BarChart3,
  Users,
  Calendar,
  UserCheck,
  Brain,
  Building2,
  Palette,
  HardHat,
  Ticket,
  Download,
} from "lucide-react";
import Image from "next/image";
import { getIconByName } from "@/utils/getIcon";
import { Technology } from "@/types/api";

const focusAreas = [
  "Разработка высокопроизводительных web-приложений на React и Next.js с использованием Server Components",
  "Глубокое изучение архитектурных паттернов (Clean Architecture, DDD) для проектирования сложных систем",
  "Оптимизация производительности приложений (Core Web Vitals) и пользовательского опыта",
  "Внедрение TypeScript для повышения надежности кодовой базы и минимизации логических ошибок",
  "Исследование и применение продвинутых возможностей Flutter для мобильной разработки",
  "Проектирование масштабируемых микросервисов на Node.js (NestJS) и Java (Spring Boot)",
  "Автоматизация процессов CI/CD и контейнеризация приложений с использованием Docker",
  "Оптимизация работы с базами данных PostgreSQL и NoSQL решениями в Firebase",
  "Изучение и внедрение современных практик мониторинга и логирования бэкенд-систем",
  "Совершенствование навыков проектирования API и автоматизации тестирования через Postman"
];

const skills = [
  {
    icon: User,
    title: "Усердие",
    description: "Работаю настойчиво и внимательно, довожу начатое до конца.",
  },
  {
    icon: BarChart3,
    title: "Аналитика",
    description:
      "Способен глубоко анализировать информацию, выделять главное и находить оптимальные решения",
  },
  {
    icon: Users,
    title: "Управление проектами",
    description:
      "Организую процессы так, чтобы задачи выполнялись вовремя и качественно",
  },
  {
    icon: Calendar,
    title: "Стратегическое планирование",
    description:
      "Умею видеть картину целиком и строить долгосрочные цели, превращая идеи в реальные шаги",
  },
  {
    icon: UserCheck,
    title: "Командная работа",
    description:
      "Ценю совместный результат, умею находить общий язык и поддерживать командный дух",
