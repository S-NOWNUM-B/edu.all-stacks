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
