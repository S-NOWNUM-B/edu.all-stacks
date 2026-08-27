'use client'

import type { Episode } from '@prisma/generated/prisma/client'
import useEmblaCarousel from 'embla-carousel-react'
import dynamic from 'next/dynamic'
import { useRouter, useSearchParams } from 'next/navigation'
const DynamicProgressBar = dynamic(
	() => import('./ProgressBar').then(mod => mod.ProgressBar),
	{ ssr: false }
)

type TSeries = {
	posterUrl: string
	episodes: Episode[]
