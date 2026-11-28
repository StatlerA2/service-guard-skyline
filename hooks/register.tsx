import type { Register, ThemeSetArgs } from 'claude-code'

import { problems, theme } from './colors'
import { SKYLINE } from './skyline'

// Brand-colored message bubbles that follow light and dark mode.
const inputs = theme.inputs as Record<'light' | 'dark', Record<string, string>>

inputs.light['bg-user-message'] = '#1E3A5F'
inputs.light['text-user-message'] = '#F4F0EB'
inputs.dark['bg-user-message'] = '#1F5592'
inputs.dark['text-user-message'] = '#FFFFFF'

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'sg-skyline', glass: { blur: 18, opacity: 0.72 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={SKYLINE} alt="A city skyline in Service Guard blues: daytime towers under drifting clouds, or a lit-window skyline at night" />
  })
}
