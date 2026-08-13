import { NextResponse } from "next/server";
import { db, COLLECTIONS } from "@/services/firebase";
import { Technology } from "@/types/api";

export const revalidate = 3600; // Кэшируем на час, так как технологии меняются редко

