/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, useEffect } from 'react';
import { Trash2, Search, X, Plus, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import type { Project } from '@/types/api';

export default function ProjectsManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTech, setSelectedTech] = useState<string>('all');
  const [categories, setCategories] = useState<string[]>([]);
  const [technologies, setTechnologies] = useState<string[]>([]);

  useEffect(() => {
    fetchProjects();
    fetchFilters();
  }, []);

  const fetchFilters = async () => {
