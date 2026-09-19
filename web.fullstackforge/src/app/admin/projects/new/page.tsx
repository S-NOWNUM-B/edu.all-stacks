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

