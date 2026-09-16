"use client";

import { signIn, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import AdminDashboard from "./AdminDashboard";
import SecuritySetup from "./components/SecuritySetup";
