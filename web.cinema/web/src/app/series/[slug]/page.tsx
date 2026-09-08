import { EpisodesCarousel } from '@/features/series/EpisodesCarousel'
import { SeriesMain } from '@/features/series/SeriesMain'
import { VideoModal } from '@/features/series/VideoModal'
import prisma from '@/lib/prisma/prisma'
import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'

type TParams = {
	params: Promise<{ slug: string }>
	searchParams: Promise<{ ep?: string }>
}

