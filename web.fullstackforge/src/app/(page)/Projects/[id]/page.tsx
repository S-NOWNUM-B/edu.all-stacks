"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Github,
  ExternalLink,
  Loader2,
  Calendar,
  Code2,
  Globe,
  FileText,
  Cpu,
  CheckCircle2,
  Clock,
  TrendingUp,
  X,
} from "lucide-react";
import { Project } from "@/types/api";

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.id as string;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "overview" | "gallery" | "process" | "results"
  >("overview");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const calculateDuration = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const months = Math.floor(diffDays / 30);
    const days = diffDays % 30;
    return { months, days };
  };

  const fetchProject = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      const data = await res.json();
      if (data.success && data.data) {
        setProject(data.data);
      }
    } catch (error) {
      console.error("Ошибка загрузки проекта:", error);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      fetchProject();
    }
  }, [projectId, fetchProject]);

  if (loading) {
    return (
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-b from-gray-900 via-black to-gray-900" />
        <Loader2 className="relative z-10 w-12 h-12 text-red-600 animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-b from-gray-900 via-black to-gray-900" />
        <div className="relative z-10 text-center px-4">
