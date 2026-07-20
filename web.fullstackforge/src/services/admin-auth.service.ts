import { db, COLLECTIONS } from "./firebase";
import bcryptjs from "bcryptjs";

export interface AdminSettings {
  passwordHash: string;
  securityQuestion: string;
