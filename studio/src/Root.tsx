import { Composition, Still } from 'remotion'
import { menu } from '@doughhoho/brand'
import { formats } from './formats'
import { ItemDrop, type ItemDropProps } from './templates/ItemDrop'
import {
  PromoReel,
  PROMO_REEL_FPS,
  promoReelDuration,
  type PromoReelProps,
} from './templates/PromoReel'
import {
  ClipReel,
  CLIP_REEL_FPS,
  clipReelDuration,
  type ClipReelProps
} from './templates/ClipReel'

const itemDropDefaults: ItemDropProps = {
  itemId: menu[0].id,
  badge: 'NEW',
  callToAction: 'Order now',
}

const promoReelDefaults: PromoReelProps = {
  hook: 'Fresh this week 🔥',
  itemIds: menu.map((m) => m.id),
  callToAction: 'Order now!',
}

// Christmas 2026 reel. Clips are trimmed from the phone videos into
// studio/public/clips/christmas-cookies/.
const christmasCookies: ClipReelProps = {
  headline:
    "let's normalize\ngifting cookies\nfor pixie gifts\ninstead of things\nno one needs",
  highlight: 'gifting cookies',
  clips: [
    { src: 'clips/christmas-cookies/01-candy-cane-dough.mp4', seconds: 2.4 },
    { src: 'clips/christmas-cookies/02-sugar-roll.mp4', seconds: 2.6 },
    { src: 'clips/christmas-cookies/03-snowball-dusting.mp4', seconds: 2.4 },
    { src: 'clips/christmas-cookies/04-pistachio-cranberry.mp4', seconds: 2.4 },
    { src: 'clips/christmas-cookies/05-cookie-tray.mp4', seconds: 5.9, speed: 1.45 }
  ],
  endCardSeconds: 2.5
}

// Every template appears here. Open `pnpm studio` to edit the text live in the
// sidebar, then render from the Studio or the command line.
export const Root = () => (
  <>
    <Still
      id="ItemDrop-square"
      component={ItemDrop}
      {...formats.square}
      defaultProps={itemDropDefaults}
    />
    <Still
      id="ItemDrop-portrait"
      component={ItemDrop}
      {...formats.portrait}
      defaultProps={itemDropDefaults}
    />
    <Still
      id="ItemDrop-story"
      component={ItemDrop}
      {...formats.story}
      defaultProps={itemDropDefaults}
    />
    <Composition
      id="PromoReel"
      component={PromoReel}
      {...formats.story}
      fps={PROMO_REEL_FPS}
      durationInFrames={promoReelDuration(promoReelDefaults.itemIds.length)}
      defaultProps={promoReelDefaults}
      calculateMetadata={({ props }) => ({
        durationInFrames: promoReelDuration(props.itemIds.length),
      })}
    />
    <Composition
      id="ClipReel-christmas-cookies"
      component={ClipReel}
      {...formats.story}
      fps={CLIP_REEL_FPS}
      durationInFrames={clipReelDuration(christmasCookies.clips)}
      defaultProps={christmasCookies}
      calculateMetadata={({ props }) => ({
        durationInFrames: clipReelDuration(props.clips)
      })}
    />
  </>
)
