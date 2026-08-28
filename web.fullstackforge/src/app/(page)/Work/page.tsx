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
