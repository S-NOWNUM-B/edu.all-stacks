"use client";

import { signIn, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import AdminDashboard from "./AdminDashboard";
import SecuritySetup from "./components/SecuritySetup";
import PasswordReset from "./components/PasswordReset";

type AdminMode = "loading" | "login" | "setup" | "reset";

export default function AdminPage() {
  const { data: session, status: sessionStatus } = useSession();
  const [mode, setMode] = useState<AdminMode>("loading");
  const [securityData, setSecurityData] = useState<{
    isSetup: boolean;
    question: string | null;
  }>({
    isSetup: false,
    question: null,
  });

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Проверяем статус безопасности при загрузке
  const checkSecurityStatus = async () => {
    try {
      const res = await fetch("/api/admin/security/status");
      const data = await res.json();
      setSecurityData(data);

      if (!data.isSetup) {
        setMode("setup");
      } else {
        setMode("login");
      }
    } catch {
      setMode("login");
    }
  };

  useEffect(() => {
    if (sessionStatus !== "loading") {
      checkSecurityStatus();
    }
  }, [sessionStatus]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Неверный пароль");
      }
    } catch {
      setError("Ошибка авторизации");
    } finally {
