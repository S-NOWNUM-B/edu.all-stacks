import { NextResponse } from "next/server";
import { db, COLLECTIONS } from "@/services/firebase";

export async function GET() {
  try {
    if (!db) {
      // Возвращаем пустые массивы вместо ошибки 503
      // Это позволит странице работать даже без Firebase
      return NextResponse.json(
        {
          success: true,
          categories: [],
          technologies: [],
        },
        { status: 200 },
      );
    }

    const snapshot = await db.collection(COLLECTIONS.PROJECTS).get();
