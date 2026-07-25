import { NextResponse } from "next/server";
import { AdminAuthService } from "@/services/admin-auth.service";
import { auth } from "@/config/auth";

export async function POST(request: Request) {
  try {
