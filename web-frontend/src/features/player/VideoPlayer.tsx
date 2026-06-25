import { useEffect, useRef } from 'react'

interface VideoPlayerProps {
  /** HLS manifest URL (.m3u8) returned by the backend. */
  streamUrl: string
  poster?: string
  title?: string
}

/**
 * Plays an HLS stream.
 *
 * Today it uses a native <video> element, which works out of the box on Safari
 * and any browser with native HLS support. The structure is intentionally ready
 * for hls.js: when you have real manifests, install `hls.js` and, inside the
 * effect below, attach an `Hls` instance to `videoRef.current` for browsers that
 * lack native support. The component's public API (`streamUrl`) won't change.
 */
export function VideoPlayer({ streamUrl, poster, title }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const canPlayNativeHls = video.canPlayType('application/vnd.apple.mpegurl') !== ''

    if (canPlayNativeHls) {
      video.src = streamUrl
      return
    }

    // --- hls.js integration point -------------------------------------------
    // import Hls from 'hls.js'
    // if (Hls.isSupported()) {
    //   const hls = new Hls()
    //   hls.loadSource(streamUrl)
    //   hls.attachMedia(video)
    //   return () => hls.destroy()
    // }
    // ------------------------------------------------------------------------

    // Fallback for now so the element still attempts playback.
    video.src = streamUrl
  }, [streamUrl])

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-black">
      <video
        ref={videoRef}
        controls
        playsInline
        poster={poster}
        aria-label={title ? `Video player for ${title}` : 'Video player'}
        className="aspect-video w-full bg-black"
      >
        Your browser does not support the video element.
      </video>
    </div>
  )
}
