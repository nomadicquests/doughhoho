import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig
} from 'remotion'
import { brand, menu } from '@doughhoho/brand'
import { headingFont, bodyFont } from '../fonts'
import { formatPrice } from '../components/Price'
import { Logo } from '../components/Logo'
import { GinghamBackground, GoldFlecks, useEnter } from '../components/Festive'
import { cookieStoryWords, type Word } from '../data/cookieStoryWords'

// The cookie box story: the owner's voiceover walking through each cookie,
// cut to her own footage, with word-by-word captions, a name label as each
// cookie is introduced, and an order screen at the end. Times are in seconds
// of the voiceover.

export const COOKIE_STORY_FPS = 30
export const COOKIE_STORY_SECONDS = 99

type Shot =
  | { at: number; clip: string }
  | { at: number; photo: string; focus: string; zoom: [number, number] }
  | { at: number; cutout: string }
  | { at: number; end: true }

const FOOTAGE = 'footage/cookie-story'

// Each shot runs until the next one starts
const shots: Shot[] = [
  { at: 0, clip: '01-box-wrapped' },
  { at: 6.9, photo: 'christmas-cookie-box/photos/box-open-sticker-fixed.jpg', focus: '50% 55%', zoom: [1.05, 1.18] },
  { at: 12.2, photo: 'christmas-cookie-box/photos/box-gift-wrapped.jpg', focus: '55% 40%', zoom: [1.0, 1.12] },
  { at: 15.8, photo: 'christmas-cookie-box/photos/box-open-sticker-fixed.jpg', focus: '38% 80%', zoom: [1.6, 2.0] },
  { at: 22.3, cutout: 'christmas-cookie-box/cutouts/butter-cookie.webp' },
  { at: 29.4, clip: '06-cane-twist' },
  { at: 32.4, clip: '07-cane-shape' },
  { at: 35.0, clip: '08-cane-close' },
  { at: 36.8, clip: '09-cran-slice' },
  { at: 40.4, clip: '10-cran-tray' },
  { at: 44.0, clip: '11-cran-outdoor' },
  { at: 48.4, clip: '12-ginger-ball' },
  { at: 51.6, clip: '13-ginger-sugar' },
  { at: 55.2, clip: '14-ginger-hand' },
  { at: 58.6, clip: '15-ginger-baked' },
  { at: 63.3, clip: '16-snowball-sugar' },
  { at: 70.0, clip: '17-snowball-close' },
  { at: 72.3, clip: '18-cane-hands' },
  { at: 77.1, clip: '19-cane-tray' },
  { at: 80.8, clip: '20-cran-tray-close' },
  { at: 84.4, photo: 'christmas-cookie-box/photos/box-open-sticker-fixed.jpg', focus: '50% 55%', zoom: [1.0, 1.1] },
  { at: 88.5, end: true }
]

// A name label as each cookie is introduced
const labels = [
  { at: 16.8, text: 'Danish Butter Cookies', count: '×4' },
  { at: 30.0, text: 'Peppermint Candy Canes', count: '×4' },
  { at: 37.8, text: 'Cranberry Pistachio Shortbread', count: '×2' },
  { at: 51.6, text: 'Triple Ginger Snap', count: '×2' },
  { at: 64.7, text: 'Peppermint Snow Ball', count: 'FREE' }
]
const LABEL_SECONDS = 4

const CAPTIONS_END = 88.5

const PhotoShot = ({
  photo,
  focus,
  zoom
}: {
  photo: string
  focus: string
  zoom: [number, number]
}) => {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  const z = interpolate(frame, [0, durationInFrames], zoom)
  return (
    <AbsoluteFill style={{ background: '#FFFFFF' }}>
      <Img
        src={staticFile(`menu/${photo}`)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: focus,
          transform: `scale(${z})`,
          transformOrigin: focus,
          filter: 'contrast(1.08) saturate(1.15)'
        }}
      />
    </AbsoluteFill>
  )
}

// The butter cookie, cut out, slowly turning on red gingham
const CutoutShot = ({ cutout }: { cutout: string }) => {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  const drop = useEnter(0, 12)
  const turn = interpolate(frame, [0, durationInFrames], [-8, 10])
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <GinghamBackground theme="red" />
      <GoldFlecks color={brand.colors.white} />
      <Img
        src={staticFile(`menu/${cutout}`)}
        style={{
          width: 760,
          transform: `translateY(${(1 - drop) * -900 - 120}px) rotate(${turn}deg)`,
          filter: 'drop-shadow(0 30px 30px rgba(0, 0, 0, 0.4))'
        }}
      />
    </AbsoluteFill>
  )
}

const EndCard = () => {
  const box = menu.find((m) => m.id === 'christmas-cookie-box') ?? menu[0]
  const badge = useEnter(0, 11)
  const head = useEnter(8, 16)
  const rows = useEnter(16, 14)
  const bye = useEnter(40, 12)
  const row = (text: string, strong = false) => (
    <div
      style={{
        background: strong ? brand.colors.white : 'rgba(255, 255, 255, 0.14)',
        color: strong ? brand.colors.secondary : brand.colors.white,
        border: strong ? 'none' : '3px solid rgba(255, 255, 255, 0.6)',
        fontWeight: 800,
        fontSize: 46,
        padding: '18px 44px',
        borderRadius: 999,
        minWidth: 640,
        textAlign: 'center'
      }}
    >
      {text}
    </div>
  )
  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        color: brand.colors.white,
        fontFamily: bodyFont,
        paddingBottom: 220
      }}
    >
      <AbsoluteFill>
        <GinghamBackground theme="red" />
        <GoldFlecks color={brand.colors.white} />
      </AbsoluteFill>
      <Logo
        variant="badgeOnDark"
        style={{
          position: 'relative',
          width: 300,
          transform: `scale(${badge}) rotate(${(1 - badge) * -90}deg)`
        }}
      />
      <div
        style={{
          position: 'relative',
          fontFamily: headingFont,
          fontWeight: 700,
          fontSize: 104,
          lineHeight: 1.05,
          textAlign: 'center',
          marginTop: 40,
          opacity: head,
          transform: `translateY(${(1 - head) * 30}px)`
        }}
      >
        Order yours now
      </div>
      <div
        style={{
          position: 'relative',
          fontWeight: 800,
          fontSize: 40,
          color: brand.colors.accent,
          marginTop: 14,
          opacity: head
        }}
      >
        {box.name} · {formatPrice(box.price, box.currency)}
      </div>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 22,
          marginTop: 50,
          opacity: rows,
          transform: `translateY(${(1 - rows) * 40}px)`
        }}
      >
        {row(`WhatsApp ${brand.whatsapp}`, true)}
        {row('Link in bio · or DM us')}
        {row('Pickup & delivery')}
      </div>
      <div
        style={{
          position: 'relative',
          fontFamily: headingFont,
          fontStyle: 'italic',
          fontWeight: 700,
          fontSize: 76,
          marginTop: 56,
          opacity: bye,
          transform: `scale(${0.9 + bye * 0.1})`
        }}
      >
        Happy holidays!
      </div>
    </AbsoluteFill>
  )
}

// Captions: short phrases, broken at pauses and punctuation, shown while
// spoken, with the current word in gold.
const phrases = (() => {
  const out: Word[][] = []
  let cur: Word[] = []
  cookieStoryWords.forEach((w, i) => {
    const next = cookieStoryWords[i + 1]
    cur.push(w)
    const pause = next ? next.s - w.e > 0.45 : true
    const stop = /[.,!?]$/.test(w.w)
    if (cur.length >= 4 || stop || pause) {
      out.push(cur)
      cur = []
    }
  })
  if (cur.length) out.push(cur)
  return out
})()

const Captions = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const t = frame / fps
  if (t >= CAPTIONS_END) return null
  const i = phrases.findIndex((p, k) => {
    const end = phrases[k + 1] ? Math.min(phrases[k + 1][0].s, p[p.length - 1].e + 0.6) : p[p.length - 1].e + 0.6
    return t >= p[0].s - 0.05 && t < end
  })
  if (i < 0) return null
  const p = phrases[i]
  // the word being spoken: the last one that has started
  let now = -1
  p.forEach((w, k) => {
    if (t >= w.s) now = k
  })
  return (
    <div
      style={{
        position: 'absolute',
        left: 70,
        right: 70,
        top: 1180,
        display: 'flex',
        justifyContent: 'center'
      }}
    >
      <div
        style={{
          background: 'rgba(0, 0, 0, 0.55)',
          borderRadius: 22,
          padding: '14px 30px',
          fontFamily: bodyFont,
          fontWeight: 800,
          fontSize: 62,
          lineHeight: 1.2,
          textAlign: 'center',
          color: brand.colors.white
        }}
      >
        {p.map((w, k) => (
          <span
            key={k}
            style={{ color: k === now ? brand.colors.accent : brand.colors.white }}
          >
            {w.w}
            {k < p.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    </div>
  )
}

const Label = ({ text, count }: { text: string; count: string }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = useEnter(0, 13)
  const out = interpolate(frame, [(LABEL_SECONDS - 0.4) * fps, LABEL_SECONDS * fps], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  })
  const free = count === 'FREE'
  return (
    <div
      style={{
        position: 'absolute',
        top: 250,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        opacity: Math.min(p, out)
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          background: brand.colors.primary,
          border: `4px solid ${brand.colors.accent}`,
          color: brand.colors.white,
          borderRadius: 999,
          padding: '16px 24px 16px 40px',
          boxShadow: '0 12px 26px rgba(0, 0, 0, 0.35)',
          transform: `translateY(${(1 - p) * -30}px)`
        }}
      >
        <span style={{ fontFamily: headingFont, fontWeight: 700, fontSize: 54 }}>{text}</span>
        <span
          style={{
            background: free ? brand.colors.secondary : brand.colors.accent,
            color: free ? brand.colors.white : brand.colors.primary,
            fontFamily: bodyFont,
            fontWeight: 800,
            fontSize: 34,
            padding: '6px 18px',
            borderRadius: 999
          }}
        >
          {count}
        </span>
      </div>
    </div>
  )
}

const ShotView = ({ shot }: { shot: Shot }) => {
  if ('clip' in shot) {
    return (
      <AbsoluteFill>
        <OffthreadVideo src={staticFile(`${FOOTAGE}/${shot.clip}.mp4`)} muted />
      </AbsoluteFill>
    )
  }
  if ('photo' in shot) return <PhotoShot {...shot} />
  if ('cutout' in shot) return <CutoutShot cutout={shot.cutout} />
  return <EndCard />
}

export const CookieStory = () => {
  const { fps } = useVideoConfig()
  const f = (s: number) => Math.round(s * fps)
  return (
    <AbsoluteFill style={{ background: '#000', fontFamily: bodyFont }}>
      {shots.map((shot, i) => {
        const next = shots[i + 1]?.at ?? COOKIE_STORY_SECONDS
        return (
          <Sequence key={i} from={f(shot.at)} durationInFrames={f(next) - f(shot.at)}>
            <ShotView shot={shot} />
          </Sequence>
        )
      })}
      <Sequence durationInFrames={f(6.9)}>
        <Logo
          variant="wordmarkOnDark"
          style={{
            position: 'absolute',
            top: 110,
            left: 540 - 140,
            width: 280,
            filter: 'drop-shadow(0 4px 12px rgba(0, 0, 0, 0.5))'
          }}
        />
      </Sequence>
      {labels.map((l) => (
        <Sequence key={l.text} from={f(l.at)} durationInFrames={f(LABEL_SECONDS)}>
          <Label text={l.text} count={l.count} />
        </Sequence>
      ))}
      <Captions />
      <Audio src={staticFile(`${FOOTAGE}/voiceover.m4a`)} />
    </AbsoluteFill>
  )
}
