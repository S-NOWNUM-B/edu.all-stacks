import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // Упрощенная версия без авторизации для совместимости с бесплатными cron сервисами
  const authHeader = request.headers.get('authorization');
