import { Badge } from '@/components/ui-shadcn/badge'
import { Button } from '@/components/ui-shadcn/button'
import type { Episode, Genre, Series } from '@prisma/generated/prisma/client'
import { Info, Play } from 'lucide-react'

type TProps = {
	series: Series & {
		genres: Genre[]
		episodes: Episode[]
	}
}

export function SeriesMain({ series }: TProps) {
