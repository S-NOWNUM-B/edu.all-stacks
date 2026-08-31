'use client'

import {
	Dialog,
	DialogContent,
	DialogTitle
} from '@/components/ui-shadcn/dialog'
import { VideoJS } from '@/components/VideoJs'
import { useRouter, useSearchParams } from 'next/navigation'

type TEpisode = {
	title: string
	videoUrl: string
	number: number
}

export function VideoModal({
	episode,
	seriesSlug
}: {
	episode: TEpisode
	seriesSlug: string
}) {
	const router = useRouter()
	const searchParams = useSearchParams()

