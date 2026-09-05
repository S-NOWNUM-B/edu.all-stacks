import type { Metadata } from 'next'

import prisma from '@/lib/prisma/prisma'
import Image from 'next/image'
import Link from 'next/link'

export const metadata: Metadata = {
	title: 'RED Series',
	description:
		'Discover and explore a wide range of captivating series on RED Series.'
}

export const revalidate = 60

export default async function Home() {
	const series = await prisma.series.findMany({
		include: {
			genres: true
		}
	})

