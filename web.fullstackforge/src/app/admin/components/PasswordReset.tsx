"use client";

import { useState } from "react";
import { Loader2, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface PasswordResetProps {
  question: string;
  onBack: () => void;
  onSuccess: () => void;
}

export default function PasswordReset({
