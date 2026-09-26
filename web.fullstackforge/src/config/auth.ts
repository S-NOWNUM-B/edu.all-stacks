import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import { AdminAuthService } from "@/services/admin-auth.service";

// Получаем secret или генерируем временный с предупреждением
const getSecret = () => {
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    console.warn("⚠️  WARNING: AUTH_SECRET is not set!");
    console.warn(
      "⚠️  Please set AUTH_SECRET environment variable on Render.com",
