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
    try {
      const res = await fetch('/api/projects/filters');
      const data = await res.json();
      if (data.success) {
        setCategories(data.categories || []);
        setTechnologies(data.technologies || []);
      }
    } catch (error) {
      console.error('Ошибка загрузки фильтров:', error);
    }
  };

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/projects?limit=100&showAll=true');
      const data = await res.json();
      if (data.success) {
        setProjects(data.projects || []);
      }
    } catch (error) {
      console.error('Ошибка загрузки проектов:', error);
      toast.error('Не удалось загрузить проекты');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить этот проект?')) return;

    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        toast.success('Проект удален');
        fetchProjects();
      } else {
        toast.error('Не удалось удалить проект');
      }
    } catch (error) {
      console.error('Ошибка удаления:', error);
      toast.error('Ошибка при удалении');
    }
  };


  const filteredProjects = (projects || [])
    .filter(p => {
      // Фильтр по поиску
      if (search) {
        const searchLower = search.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(searchLower);
        const matchDesc = p.shortDescription.toLowerCase().includes(searchLower);
        const matchTech = p.technologies.some(t => t.toLowerCase().includes(searchLower));
        if (!matchTitle && !matchDesc && !matchTech) return false;
      }
      
      // Фильтр по категории
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      
      // Фильтр по технологии
      if (selectedTech !== 'all' && !p.technologies.includes(selectedTech)) return false;
      
      return true;
    })
    .sort((a, b) => {
      // Сортировка по дате
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('all');
