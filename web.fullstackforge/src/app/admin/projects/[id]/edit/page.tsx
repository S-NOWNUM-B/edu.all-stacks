"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Loader } from "lucide-react";
import Link from "next/link";
import ProjectEditor from "@/app/admin/components/ProjectEditor";
import type { Project } from "@/types/api";

export default function EditProjectPage() {
  const router = useRouter();
  const params = useParams();
