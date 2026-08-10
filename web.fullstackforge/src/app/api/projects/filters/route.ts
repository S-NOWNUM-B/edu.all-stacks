import { NextResponse } from "next/server";
import { db, COLLECTIONS } from "@/services/firebase";

export async function GET() {
  try {
    if (!db) {
