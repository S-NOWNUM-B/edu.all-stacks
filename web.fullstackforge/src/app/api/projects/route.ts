import { NextRequest, NextResponse } from "next/server";
import { db, COLLECTIONS } from "@/services/firebase";
import type { Project } from "@/types/api";

// Кэширование на 60 секунд - мгновенная загрузка!
export const revalidate = 60;

export async function GET(request: NextRequest) {
  try {
    // Проверка инициализации Firebase
    if (!db) {
      console.warn(
        "[API/Projects GET] Firebase не инициализирован, возвращаем пустой массив",
      );
