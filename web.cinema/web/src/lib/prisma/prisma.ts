import { PrismaPg } from '@prisma/adapter-pg'; // Импорт адаптера для PostgreSQL
import { PrismaClient } from '../../../prisma/generated/prisma/client'; // Импорт сгенерированного клиента Prisma для взаимодействия с базой данных

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }; // Создаем глобальную переменную для хранения экземпляра PrismaClient, чтобы избежать создания нескольких экземпляров при горячей перезагрузке в разработке

// Функция для создания экземпляра PrismaClient с использованием адаптера PostgreSQL
function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL; // Получаем строку подключения к базе данных из переменных окружения
