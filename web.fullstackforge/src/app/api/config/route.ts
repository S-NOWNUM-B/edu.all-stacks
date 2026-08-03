import { NextRequest, NextResponse } from 'next/server';
import { db, COLLECTIONS } from '@/services/firebase';
import { ConfigKey } from '@/types/api';

/**
 * GET /api/config?key=home|about|contact
 * Получить конфигурацию страницы по ключу
 * Или получить все конфигурации, если ключ не указан
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key') as ConfigKey | null;

    if (key) {
      const snapshot = await db.collection(COLLECTIONS.CONFIG)
        .where('key', '==', key)
        .limit(1)
