"use client";

import { motion, AnimatePresence } from "framer-motion";
import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { useState } from "react";
import ProjectsManager from "./components/ProjectsManager";
import TechnologyManager from "./components/TechnologyManager";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"projects" | "technologies">(
    "projects",
  );

  const handleLogout = async () => {
    try {
      await signOut({ callbackUrl: "/admin" });
      toast.success("Вы вышли из системы");
    } catch (error) {
      console.error("Ошибка при выходе:", error);
      toast.error("Ошибка при выходе");
    }
  };

  return (
