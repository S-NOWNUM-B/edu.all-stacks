import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // Упрощенная версия без авторизации для совместимости с бесплатными cron сервисами
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  
  // Логирование для диагностики
  console.log('🔍 Cron ping получен:', {
    timestamp: new Date().toISOString(),
    hasAuthHeader: !!authHeader,
    hasCronSecret: !!cronSecret,
