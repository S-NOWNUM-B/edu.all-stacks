import { PrismaPg } from '@prisma/adapter-pg';
import 'dotenv/config';
import { Pool } from 'pg';
import { PrismaClient } from './generated/prisma/client';

const pool = new Pool({
	connectionString: process.env.DATABASE_URL,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

const VIDEO_URL = 'videos/demo.mkv';

async function main() {
	// Очистка данных
	await prisma.episode.deleteMany();
	await prisma.series.deleteMany();
