import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig
} from 'remotion'
import { brand } from '@doughhoho/brand'
import { bodyFont } from '../fonts'
import { Logo } from '../components/Logo'

export type ReelClip = {
  src: string // path under studio/public/, e.g. clips/my-reel/01.mp4
  seconds: number // how long it stays on screen
  speed?: number // playback speed, 1 = normal
}

export type ClipReelProps = {
  headline: string // the text overlay, shown for the whole reel; use \n for line breaks
  highlight: string // a phrase inside the headline to pick out in red ('' for none)
  clips: ReelClip[]
  endCardSeconds: number // the logo and handle appear over the last clip for this long
}

export const CLIP_REEL_FPS = 30

export const clipReelDuration = (clips: ReelClip[]) =>
  clips.reduce((total, c) => total + Math.round(c.seconds * CLIP_REEL_FPS), 0)

// Instagram covers the top ~220px and bottom ~420px of a reel with its own
// buttons and caption, so text stays between them.
const SAFE_TOP = 270

const Clip = ({ clip }: { clip: ReelClip }) => {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  // A slow push-in keeps each shot moving.
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.06])
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
      <OffthreadVideo
        src={staticFile(clip.src)}
        playbackRate={clip.speed ?? 1}
        muted
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </AbsoluteFill>
  )
}

// Each wrapped line gets its own rounded box, like Instagram's text tool.
const boxStyle = (background: string, color: string): React.CSSProperties => ({
  background,
  color,
  padding: '4px 24px',
  borderRadius: 20,
  boxDecorationBreak: 'clone',
  WebkitBoxDecorationBreak: 'clone'
})

const Headline = ({ text, highlight }: { text: string; highlight: string }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const pop = spring({ frame, fps, config: { damping: 13 } })
  const lines = text.split('\n').map((line) => {
    const at = highlight ? line.indexOf(highlight) : -1
    return at === -1
      ? [{ text: line, hot: false }]
      : [
          { text: line.slice(0, at), hot: false },
          { text: highlight, hot: true },
          { text: line.slice(at + highlight.length), hot: false }
        ].filter((p) => p.text.trim() !== '')
  })
  return (
    <AbsoluteFill style={{ alignItems: 'center', paddingTop: SAFE_TOP }}>
      <div
        style={{
          width: 920,
          textAlign: 'center',
          fontFamily: bodyFont,
          fontWeight: 800,
          fontSize: 80,
          lineHeight: 1.45,
          opacity: pop,
          transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`
        }}
      >
        {lines.map((parts, i) => (
          <div key={i}>
            {parts.map((p, j) => (
              <span
                key={j}
                style={
                  p.hot
                    ? boxStyle(brand.colors.secondary, brand.colors.textOnPrimary)
                    : boxStyle(brand.colors.background, brand.colors.text)
                }
              >
                {p.text.trim()}
              </span>
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  )
}

const EndCard = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const pop = spring({ frame, fps, config: { damping: 11 } })
  const handleIn = interpolate(frame, [8, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  })
  return (
    <AbsoluteFill
      style={{ alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 470 }}
    >
      <Logo
        variant="badge"
        style={{
          width: 330,
          transform: `scale(${pop}) rotate(${(1 - pop) * -20}deg)`,
          filter: 'drop-shadow(0 12px 30px rgba(0,0,0,0.35))'
        }}
      />
      <div
        style={{
          ...boxStyle(brand.colors.primary, brand.colors.accent),
          marginTop: 24,
          fontFamily: bodyFont,
          fontWeight: 800,
          fontSize: 54,
          opacity: handleIn
        }}
      >
        {brand.handle}
      </div>
    </AbsoluteFill>
  )
}

// A vertical reel cut from your own clips, with one bold text overlay on top
// throughout and the logo at the end.
export const ClipReel = ({ headline, highlight, clips, endCardSeconds }: ClipReelProps) => {
  const fps = CLIP_REEL_FPS
  const total = clipReelDuration(clips)
  const endFrames = Math.round(endCardSeconds * fps)
  let from = 0
  return (
    <AbsoluteFill style={{ background: brand.colors.primary }}>
      {clips.map((clip, i) => {
        const frames = Math.round(clip.seconds * fps)
        const start = from
        from += frames
        return (
          <Sequence key={i} from={start} durationInFrames={frames}>
            <Clip clip={clip} />
          </Sequence>
        )
      })}
      <Headline text={headline} highlight={highlight} />
      <Sequence from={total - endFrames}>
        <EndCard />
      </Sequence>
    </AbsoluteFill>
  )
}
