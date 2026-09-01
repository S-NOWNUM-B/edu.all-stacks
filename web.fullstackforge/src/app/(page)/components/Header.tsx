"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";

const navLinks = [
  { href: "/", label: "Главная" },
  { href: "/About", label: "Обо мне" },
  { href: "/Projects", label: "Проекты" },
  { href: "/Work", label: "Условия работы" },
