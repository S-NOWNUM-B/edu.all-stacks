export function ProgressBar({
	ep,
	series
}: {
	ep: { number: number; durationSec: number }
	series: { slug: string }
}) {
	const getEpisodeProgress = (epNumber: number, duration: number) => {
		const key = `progress:${series.slug}:${epNumber}`

		if (typeof window === 'undefined') return 0

		const savedTime = localStorage.getItem(key)

