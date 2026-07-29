import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db, COLLECTIONS } from "@/services/firebase";
import { Technology } from "@/types/api";

export async function GET() {
  try {
    if (!db) {
      return NextResponse.json(
        { success: false, error: "Firebase not initialized" },
        { status: 500 },
      );
    }

