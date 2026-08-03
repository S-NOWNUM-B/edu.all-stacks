import { NextRequest, NextResponse } from 'next/server';
import { db, COLLECTIONS } from '@/services/firebase';
import { ConfigKey } from '@/types/api';

/**
 * GET /api/config?key=home|about|contact
 * Получить конфигурацию страницы по ключу
 * Или получить все конфигурации, если ключ не указан
 */
