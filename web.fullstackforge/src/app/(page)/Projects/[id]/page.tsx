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
