import { NextRequest, NextResponse } from 'next/server';
import { db, COLLECTIONS } from '@/services/firebase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: 'Firebase не настроен. Добавьте валидные credentials в .env.local' },
        { status: 503 }
      );
    }

    const { id } = await params;
    
    const docRef = db.collection(COLLECTIONS.PROJECTS).doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return NextResponse.json(
        { success: false, error: 'Проект не найден' },
        { status: 404 }
      );
    }
