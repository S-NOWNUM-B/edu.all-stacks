import { db, COLLECTIONS } from "./firebase";
import bcryptjs from "bcryptjs";

export interface AdminSettings {
  passwordHash: string;
  securityQuestion: string;
  securityAnswerHash: string;
  isSetup: boolean;
}

export class AdminAuthService {
  private static readonly DOC_ID = "main_admin";

  /**
   * Получает настройки безопасности админа
   */
  static async getSettings(): Promise<AdminSettings | null> {
    try {
      if (!db) return null;
      const doc = await db
