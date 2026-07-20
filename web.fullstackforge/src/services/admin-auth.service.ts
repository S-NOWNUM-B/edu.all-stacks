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

