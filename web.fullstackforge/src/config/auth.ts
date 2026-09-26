import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import { AdminAuthService } from "@/services/admin-auth.service";

// Получаем secret или генерируем временный с предупреждением
