"use client";

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ProjectEditor from "@/app/admin/components/ProjectEditor";

export default function NewProjectPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Предотвращаем hydration issues
  if (!mounted && typeof window !== "undefined") {
    setMounted(true);
  }

  if (!mounted) {
    return null;
  }

  return (
    <div className="relative min-h-screen bg-black">
      <div className="absolute inset-0 bg-linear-to-b from-gray-900 via-black to-gray-900" />
      <div
        className="absolute inset-0 bg-size-[4rem_4rem] mask-[radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"
        style={{
          backgroundImage:
