'use client'

import { useEffect, useRef } from 'react'
import videojs from 'video.js'
import 'video.js/dist/video-js.css'

type TPlayer = ReturnType<typeof videojs>

type TOptions = Parameters<typeof videojs>[1]

type TVideoJSProps = {
	options: TOptions
	onReady?: (player: TPlayer) => void
	className?: string
