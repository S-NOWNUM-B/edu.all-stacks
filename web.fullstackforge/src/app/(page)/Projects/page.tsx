"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, Eye, Search, Calendar, X, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Project } from "@/types/api";

const calculateDuration = (
  startDate?: string,
  endDate?: string,
): string | null => {
  if (!startDate || !endDate) return null;

  const start = new Date(startDate);
  const end = new Date(endDate);

  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
