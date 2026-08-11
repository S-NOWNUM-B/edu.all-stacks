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
      return NextResponse.json(
        {
          success: true,
          projects: [],
          total: 0,
          currentPage: 1,
          totalPages: 0,
        },
        { status: 200 },
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
