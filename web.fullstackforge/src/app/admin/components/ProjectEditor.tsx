import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  AlertCircle,
  Plus,
  Clock,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import {
  Technology,
  ProcessStep,
  ResultMetric,
  GalleryImage,
} from "@/types/api";

interface ProjectData {
  _id?: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  functionality: string;
  thumbnail: string;
  gallery?: GalleryImage[];
  processSteps?: ProcessStep[];
  resultMetrics?: ResultMetric[];
  technologies: string[];
  category: string;
  githubUrl?: string;
  demoUrl?: string;
  status: "draft" | "published";
  featured: boolean;
  startedAt?: string;
  completedAt?: string;
  clientName?: string;
  challenges?: string;
