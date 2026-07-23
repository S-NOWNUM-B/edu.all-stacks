import { NextResponse } from "next/server";
import { AdminAuthService } from "@/services/admin-auth.service";

export async function POST(request: Request) {
  try {
    const { answer, newPassword } = await request.json();
