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
    <div className="relative min-h-screen bg-black">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-linear-to-b from-gray-900 via-black to-gray-900" />
      <div
        className="absolute inset-0 bg-size-[4rem_4rem] mask-[radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"
        style={{
          backgroundImage:
