window.__ModuleLoader__.load({
  id: 'dsh-kit-pulse',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'kitPulse'
    const COPY_BY_LOCALE = Object.freeze({
      ru: Object.freeze({
        'dock.label': 'Кит-пульс',
        'dock.kicker': 'Кит-пульс',
        'state.idle': 'Дремлет',
        'state.running': 'Ныряет',
        'state.waiting': 'Ждёт вашего „да“',
        'state.failed': 'Сбой — смотреть журнал',
        'aria.idle': 'Кит-пульс: Дремлет — сессия свободна',
        'aria.running': 'Кит-пульс: Ныряет — агент работает',
        'aria.waiting': 'Кит-пульс: Ждёт вашего „да“ — нужно ваше действие',
        'aria.failed': 'Кит-пульс: Сбой — смотреть журнал',
      }),
      en: Object.freeze({
        'dock.label': 'Kit Pulse',
        'dock.kicker': 'Kit Pulse',
        'state.idle': 'Dozing',
        'state.running': 'Diving',
        'state.waiting': 'Waiting for your “yes”',
        'state.failed': 'Failure — check the log',
        'aria.idle': 'Kit Pulse: Dozing — session is idle',
        'aria.running': 'Kit Pulse: Diving — agent is working',
        'aria.waiting': 'Kit Pulse: Waiting for your “yes” — your action is needed',
        'aria.failed': 'Kit Pulse: Failure — check the log',
      }),
      zh: Object.freeze({
        'dock.label': '鲸鱼脉动',
        'dock.kicker': '鲸鱼脉动',
        'state.idle': '打盹中',
        'state.running': '下潜中',
        'state.waiting': '等您说“好”',
        'state.failed': '故障 — 查看日志',
        'aria.idle': '鲸鱼脉动：打盹中 — 会话空闲',
        'aria.running': '鲸鱼脉动：下潜中 — 智能体正在工作',
        'aria.waiting': '鲸鱼脉动：等您说“好” — 需要您操作',
        'aria.failed': '鲸鱼脉动：故障 — 查看日志',
      }),
    })

    // Bubbles live mostly around the whale; two quiet stragglers cross the text side.
    const BUBBLES = [
      { left: '6.5%', size: 4.0, duration: 7.6, delay: -1.1, drift: '5px', top: '44%' },
      { left: '15%', size: 2.5, duration: 6.4, delay: -4.0, drift: '-4px', top: '27%' },
      { left: '21.5%', size: 5.0, duration: 8.9, delay: -2.3, drift: '6px', top: '35%' },
      { left: '29%', size: 3.0, duration: 7.1, delay: -5.2, drift: '-3px', top: '18%' },
      { left: '11.5%', size: 3.4, duration: 8.2, delay: -6.0, drift: '3px', top: '55%' },
      { left: '33%', size: 2.2, duration: 6.0, delay: -0.5, drift: '-2px', top: '29%' },
      { left: '78%', size: 3.0, duration: 8.6, delay: -3.2, drift: '-3px', top: '24%' },
      { left: '86%', size: 4.2, duration: 9.5, delay: -6.7, drift: '4px', top: '38%' },
    ]

    // Both paths repeat after exactly half of the 720-unit viewBox, so a -50% shift
    // lands on identical artwork and the tide loops without a seam.
    const WAVES = {
      far: 'M0 14 Q 90 4 180 14 T 360 14 T 540 14 T 720 14 L 720 30 L 0 30 Z',
      near: 'M0 19 Q 45 13 90 19 T 180 19 T 270 19 T 360 19 T 450 19 T 540 19 T 630 19 T 720 19 L 720 30 L 0 30 Z',
    }

    /** Pending user input is strongest; work is next; a failed unread turn is a quiet red accent. */
    function phaseOf(status) {
      if (status === undefined || status === null) return 'idle'
      if (status.pendingInteraction !== undefined) return 'waiting'
      if (status.running === true) return 'running'
      if (status.completionFailed === true) return 'failed'
      return 'idle'
    }

    function whaleFace(phase) {
      if (phase === 'waiting') {
        return h('g', { className: 'kp-face' },
          h('path', {
            d: 'M91.3 17.5 C 94.3 15.4 98.2 15.3 100.8 17.1',
            fill: 'none', stroke: '#062746', strokeWidth: 1.35, strokeLinecap: 'round', opacity: '.82',
          }),
          h('circle', { cx: 96.4, cy: 23.4, r: 5.3, fill: '#fffaf0' }),
          h('circle', { cx: 96.4, cy: 23.4, r: 5.3, fill: 'none', stroke: '#ffd17b', strokeWidth: .7, opacity: .95 }),
          h('circle', { cx: 97.55, cy: 23.6, r: 3.05, fill: '#062746' }),
          h('circle', { cx: 98.55, cy: 22.3, r: 1.15, fill: '#ffffff' }),
          h('circle', { cx: 97.85, cy: 24.05, r: .55, fill: '#ffd47f' }),
          h('ellipse', { cx: 104.2, cy: 33.25, rx: 1.15, ry: 1.45, fill: '#062746', opacity: '.88' }),
        )
      }
      if (phase === 'running') {
        return h('g', { className: 'kp-face' },
          h('ellipse', { cx: 96.4, cy: 23.7, rx: 2.85, ry: 3.35, fill: '#062746' }),
          h('circle', { cx: 97.35, cy: 22.6, r: .95, fill: '#ffffff' }),
          h('circle', { cx: 95.45, cy: 24.8, r: .45, fill: '#9ceeff', opacity: '.8' }),
          h('path', {
            d: 'M99.5 32.2 C 101.5 33.7 104.1 33.5 105.6 31.8',
            fill: 'none', stroke: '#062746', strokeWidth: 1.25, strokeLinecap: 'round', opacity: '.62',
          }),
        )
      }
      if (phase === 'failed') {
        return h('g', { className: 'kp-face' },
          h('path', {
            d: 'M92.9 24.1 C 95.2 25.5 98.7 25.6 101.1 24',
            fill: 'none', stroke: '#062746', strokeWidth: 1.75, strokeLinecap: 'round', opacity: '.9',
          }),
          h('path', {
            d: 'M100 34.1 C 101.7 32.9 104.1 32.8 105.6 33.8',
            fill: 'none', stroke: '#062746', strokeWidth: 1.25, strokeLinecap: 'round', opacity: '.62',
          }),
        )
      }
      return h('g', { className: 'kp-face' },
        h('path', {
          d: 'M92.5 23.5 C 94.8 26.1 98.9 26.1 101.4 23.4',
          fill: 'none', stroke: '#062746', strokeWidth: 1.9, strokeLinecap: 'round',
        }),
        h('path', {
          d: 'M92.6 23.3 L 90.8 24.6 M 94 25.2 L 93 27.1',
          fill: 'none', stroke: '#062746', strokeWidth: 1.05, strokeLinecap: 'round', opacity: '.7',
        }),
        h('path', {
          d: 'M99.9 32.4 C 101.6 33.7 104 33.5 105.5 31.9',
          fill: 'none', stroke: '#062746', strokeWidth: 1.25, strokeLinecap: 'round', opacity: '.55',
        }),
      )
    }

    function Whale({ phase }) {
      const uid = React.useId().replace(/:/g, '')
      const bodyId = `kp-body-${uid}`
      const finId = `kp-fin-${uid}`
      const dorsalId = `kp-dorsal-${uid}`
      return h('svg', {
        className: 'kp-swimmer',
        viewBox: '0 0 120 50',
        preserveAspectRatio: 'xMidYMid meet',
        'aria-hidden': true,
        focusable: 'false',
      },
      h('defs', null,
        h('linearGradient', { id: bodyId, x1: '32', y1: '9', x2: '82', y2: '46', gradientUnits: 'userSpaceOnUse' },
          h('stop', { offset: '0', stopColor: '#e0faff' }),
          h('stop', { offset: '.27', stopColor: '#a1e9ff' }),
          h('stop', { offset: '.58', stopColor: '#5fc2f4' }),
          h('stop', { offset: '1', stopColor: '#2c7ed0' }),
        ),
        h('linearGradient', { id: finId, x1: '57', y1: '35', x2: '79', y2: '46', gradientUnits: 'userSpaceOnUse' },
          h('stop', { offset: '0', stopColor: '#a7ebff' }),
          h('stop', { offset: '.55', stopColor: '#54b9ee' }),
          h('stop', { offset: '1', stopColor: '#297cc5' }),
        ),
        h('linearGradient', { id: dorsalId, x1: '61', y1: '5', x2: '66', y2: '13', gradientUnits: 'userSpaceOnUse' },
          h('stop', { offset: '0', stopColor: '#c8f5ff' }),
          h('stop', { offset: '1', stopColor: '#4aa9e3' }),
        ),
      ),
      // Fountain: a stem, two soft arcs and a handful of droplets.
      h('g', {
        className: 'kp-fountain', fill: 'none', stroke: 'currentColor',
        strokeLinecap: 'round', strokeLinejoin: 'round',
      },
        h('path', { d: 'M89.6 10.9 C 89.3 8.5 89.5 6.3 90.6 4.3', strokeWidth: 1.65 }),
        h('path', { d: 'M89.6 7.4 C 87.4 4.5 84.4 3.3 81.5 3.8', strokeWidth: 1.45 }),
        h('path', { d: 'M90.8 7.2 C 93 4.3 96 3.4 98.8 3.9', strokeWidth: 1.45 }),
        h('circle', { cx: 79.8, cy: 5.1, r: 1.25, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 77.7, cy: 7.2, r: .8, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 100.7, cy: 5.2, r: 1.2, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 103, cy: 7.1, r: .75, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 90.6, cy: 2.0, r: 1.05, fill: 'currentColor', stroke: 'none' }),
      ),
      // Tail and flukes sit behind the body so the overlap at the peduncle is seamless.
      h('path', {
        className: 'kp-tail',
        d: 'M35 25.2 C 29.5 24.5 21.5 19.2 13 12.1 C 8.2 8.3 4.1 9.8 5.3 14.1 C 7.2 20.4 17 25.3 27.5 28.8 C 18.6 31.7 10.7 37.3 5.2 43.8 C 2.8 46.9 5.7 48.8 8.9 46.1 C 17.3 40.7 26.4 35.3 35 31.6 Z',
        fill: `url(#${bodyId})`, stroke: 'rgba(6, 37, 66, .34)', strokeWidth: .8, strokeLinejoin: 'round',
      }),
      // Rounded, forward-facing baby whale: deliberately unlike the brand mark.
      h('path', {
        className: 'kp-body',
        d: 'M31 25.3 C 42 17 56 11.5 73.5 10.6 C 90.5 9.5 104.4 15.1 108.4 25.1 C 111.5 33.8 101.1 40.8 82.3 42.2 C 64.2 43.6 47 38.9 34.5 32 C 29.7 29.6 29.3 27.4 31 25.3 Z',
        fill: `url(#${bodyId})`, stroke: 'rgba(6, 37, 66, .38)', strokeWidth: .85, strokeLinejoin: 'round',
      }),
      h('path', {
        className: 'kp-dorsal',
        d: 'M59.5 12.3 C 59.8 8.6 62.4 5.7 66.9 4.3 C 66.5 7.2 67.4 9.8 69.3 12.6 Z',
        fill: `url(#${dorsalId})`, stroke: 'rgba(6, 37, 66, .32)', strokeWidth: .7, strokeLinejoin: 'round',
      }),
      h('path', {
        d: 'M104.6 32.4 C 96.5 39.2 82.5 41.7 68.8 40 C 57.2 38.6 45.9 34.5 37.2 29.8 C 49.3 35.2 63.7 38.5 79.6 38.2 C 90.5 38 99.2 35.9 104.6 32.4 Z',
        fill: '#e5faff', opacity: .32,
      }),
      h('path', {
        d: 'M73 37.9 C 84 39.3 96.3 37.4 104.3 32.6 M 73.2 39.5 C 82.3 40.5 93.6 39.4 101 36.2',
        fill: 'none', stroke: '#effcff', strokeWidth: .75, strokeLinecap: 'round', opacity: .4,
      }),
      h('path', {
        d: 'M51.5 18.7 C 61.5 13.7 74.5 12 85.5 13.2',
        fill: 'none', stroke: 'rgba(255,255,255,.38)', strokeWidth: 1.15, strokeLinecap: 'round',
      }),
      h('g', { className: 'kp-fin' },
        h('path', {
          d: 'M80.3 33.9 C 73.5 33.3 64.2 36.1 54.8 43.9 C 57.3 46.8 64.4 46.6 71.2 44.4 C 77 42.5 82.3 38.3 84.2 34.6 Z',
          fill: `url(#${finId})`, stroke: 'rgba(6, 37, 66, .42)', strokeWidth: .8, strokeLinejoin: 'round',
        }),
      ),
      whaleFace(phase),
      )
    }

    function KitPulse({ sessionId, useSessionStatus, t }) {
      const status = useSessionStatus(snapshot => snapshot.get(sessionId))
      const phase = phaseOf(status)
      const label = t(`state.${phase}`)
      const ariaLabel = t(`aria.${phase}`)
      const bubbleTempo = phase === 'running' ? 0.46 : phase === 'failed' ? 0.9 : 1.16

      return h('div', {
        className: `kp-root kp-${phase}`,
        role: 'status',
        'aria-live': 'polite',
        'aria-atomic': true,
        'aria-label': ariaLabel,
        title: ariaLabel,
        'data-kit-pulse': '1',
        'data-phase': phase,
      },
      h('style', null, STYLES),
      h('span', { className: 'kp-aura', 'aria-hidden': true }),
      h('span', { className: 'kp-bubbles', 'aria-hidden': true },
        BUBBLES.map((bubble, index) => h('span', {
          key: `${phase}-${index}`,
          className: 'kp-bubble',
          style: {
            left: bubble.left,
            width: `${bubble.size}px`,
            height: `${bubble.size}px`,
            animationDuration: `${(bubble.duration * bubbleTempo).toFixed(2)}s`,
            animationDelay: `${bubble.delay}s`,
            '--kp-drift': bubble.drift,
            '--kp-top': bubble.top,
          },
        })),
      ),
      h('div', { className: 'kp-scene', 'aria-hidden': true }, h(Whale, { phase })),
      h('span', { className: 'kp-divider', 'aria-hidden': true }),
      h('span', { className: 'kp-copy', 'aria-hidden': true },
        h('span', { className: 'kp-kicker' }, t('dock.kicker')),
        h('span', { className: 'kp-label' }, label),
      ),
      h('span', { className: 'kp-waves', 'aria-hidden': true },
        h('svg', { className: 'kp-wave kp-wave--far', viewBox: '0 0 720 30', preserveAspectRatio: 'none', focusable: 'false' },
          h('path', { d: WAVES.far, fill: '#34afdf', fillOpacity: '.24' }),
        ),
        h('svg', { className: 'kp-wave kp-wave--near', viewBox: '0 0 720 30', preserveAspectRatio: 'none', focusable: 'false' },
          h('path', { d: WAVES.near, fill: '#0c3f6c', fillOpacity: '.92' }),
          h('path', { d: WAVES.near, fill: 'none', stroke: '#70d2f4', strokeOpacity: '.20', strokeWidth: 1.1 }),
        ),
      ),
      )
    }

    const STYLES = `
.kp-root {
  --kp-accent: #7fb4df;
  --kp-accent-rgb: 127, 180, 223;
  --kp-spray: #9edff5;
  container-type: inline-size;
  container-name: kit-pulse;
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  flex: 0 1 360px;
  width: 360px;
  max-width: 100%;
  min-width: 0;
  height: 52px;
  margin: 0;
  padding: 0;
  border: 1px solid rgba(172, 220, 255, .18);
  border-radius: 26px;
  overflow: hidden;
  background: linear-gradient(180deg, #061a35 0%, #08284b 56%, #04152e 100%);
  box-shadow: 0 6px 18px -10px rgba(2, 10, 24, .75), 0 0 0 1px rgba(var(--kp-accent-rgb), .10), 0 0 18px -9px rgba(var(--kp-accent-rgb), .55);
  color: #f3fbff;
  font-family: var(--dsw-font-family, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif);
  line-height: 1.2;
  user-select: none;
  -webkit-user-select: none;
  transition: border-color .55s ease, box-shadow .55s ease;
}
.kp-root::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
  pointer-events: none;
  background: linear-gradient(180deg, rgba(255, 255, 255, .10) 0%, rgba(255, 255, 255, .025) 26%, rgba(255, 255, 255, 0) 50%);
}
.kp-root.kp-idle {
  --kp-accent: #7fb4df;
  --kp-accent-rgb: 127, 180, 223;
  --kp-spray: #9edff5;
}
.kp-root.kp-running {
  --kp-accent: #3de8d2;
  --kp-accent-rgb: 61, 232, 210;
  --kp-spray: #c6fff8;
  border-color: rgba(97, 242, 226, .36);
  box-shadow: 0 0 0 1px rgba(61, 232, 210, .24), 0 0 24px -7px rgba(61, 232, 210, .64), 0 8px 20px -12px rgba(0, 15, 28, .75);
}
.kp-root.kp-waiting {
  --kp-accent: #ffc46a;
  --kp-accent-rgb: 255, 196, 106;
  --kp-spray: #ffe2a8;
  border-color: rgba(255, 205, 129, .33);
  box-shadow: 0 0 0 1px rgba(255, 196, 106, .22), 0 0 22px -8px rgba(255, 196, 106, .60), 0 8px 20px -12px rgba(0, 15, 28, .75);
}
.kp-root.kp-failed {
  --kp-accent: #ff7f88;
  --kp-accent-rgb: 255, 127, 136;
  --kp-spray: #ffc0c3;
  border-color: rgba(255, 143, 147, .36);
  box-shadow: 0 0 0 1px rgba(255, 127, 136, .22), 0 0 22px -8px rgba(255, 127, 136, .55), 0 8px 20px -12px rgba(0, 15, 28, .75);
  animation: kp-tremble .34s linear infinite;
}
.kp-aura {
  position: absolute;
  inset: -20%;
  z-index: 0;
  pointer-events: none;
  background: radial-gradient(ellipse at 19% 52%, rgba(var(--kp-accent-rgb), .66) 0%, rgba(var(--kp-accent-rgb), .20) 31%, rgba(var(--kp-accent-rgb), 0) 61%);
  opacity: .4;
  transition: opacity .5s ease;
  animation: kp-aura-rest 5.6s ease-in-out infinite;
}
.kp-root.kp-running .kp-aura {
  opacity: .72;
  animation: kp-aura-pulse 2.25s ease-in-out infinite;
}
.kp-root.kp-waiting .kp-aura {
  opacity: .68;
  animation: kp-aura-pulse 3.4s ease-in-out infinite;
}
.kp-root.kp-failed .kp-aura {
  opacity: .56;
  animation: kp-aura-pulse 1.5s ease-in-out infinite;
}
.kp-bubbles {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}
.kp-bubble {
  position: absolute;
  bottom: -7px;
  display: block;
  box-sizing: border-box;
  border-radius: 50%;
  border: 1px solid rgba(var(--kp-accent-rgb), .78);
  background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, .60) 0%, rgba(var(--kp-accent-rgb), .16) 48%, rgba(var(--kp-accent-rgb), .03) 76%);
  box-shadow: inset -1px -1px 2px rgba(3, 24, 49, .35);
  opacity: 0;
  animation: kp-rise 7s linear infinite;
  will-change: transform, opacity;
}
.kp-root.kp-waiting .kp-bubble {
  animation-play-state: paused;
}
.kp-scene {
  position: absolute;
  left: 7.5px;
  top: 2px;
  width: 116px;
  height: 48.33px;
  z-index: 2;
  pointer-events: none;
}
.kp-swimmer {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  transform-origin: 52% 56%;
  will-change: transform;
  transition: filter .5s ease, opacity .5s ease;
}
.kp-root.kp-idle .kp-swimmer {
  filter: saturate(.70) brightness(.88);
  opacity: .94;
  animation: kp-breathe 5.2s ease-in-out infinite;
}
.kp-root.kp-running .kp-swimmer {
  filter: saturate(1.12) brightness(1.07) drop-shadow(0 0 5px rgba(78, 246, 226, .45));
  animation: kp-swim 2.7s ease-in-out infinite;
}
.kp-root.kp-waiting .kp-swimmer {
  filter: saturate(1.04) brightness(1.04) drop-shadow(0 0 5px rgba(255, 195, 100, .36));
  animation: none;
  transform: translate(2px, -.5px) rotate(-4deg);
}
.kp-root.kp-failed .kp-swimmer {
  filter: saturate(.72) brightness(.9) drop-shadow(0 0 5px rgba(255, 118, 125, .45));
  animation: kp-shiver 1.65s ease-in-out infinite;
}
.kp-tail {
  transform-box: fill-box;
  transform-origin: 94% 50%;
}
.kp-root.kp-running .kp-tail {
  animation: kp-tail-swim 1.34s ease-in-out infinite alternate;
}
.kp-root.kp-idle .kp-tail {
  animation: kp-tail-rest 6.4s ease-in-out infinite alternate;
}
.kp-fin {
  transform-box: fill-box;
  transform-origin: 92% 12%;
}
.kp-root.kp-running .kp-fin {
  animation: kp-fin-swim 1.25s ease-in-out infinite alternate;
}
.kp-root.kp-idle .kp-fin {
  animation: kp-fin-rest 5.2s ease-in-out infinite alternate;
}
.kp-dorsal {
  transform-box: fill-box;
  transform-origin: 50% 100%;
}
.kp-root.kp-running .kp-dorsal {
  animation: kp-dorsal-swim 2.7s ease-in-out infinite;
}
.kp-fountain {
  color: var(--kp-spray);
  transform-box: fill-box;
  transform-origin: 50% 100%;
}
.kp-root.kp-running .kp-fountain {
  animation: kp-spout 1.4s ease-in-out infinite alternate;
}
.kp-root.kp-idle .kp-fountain {
  animation: kp-spout-rest 4.8s ease-in-out infinite alternate;
}
.kp-divider {
  position: absolute;
  left: 127px;
  top: 13px;
  bottom: 13px;
  width: 1px;
  z-index: 4;
  pointer-events: none;
  background: linear-gradient(180deg, rgba(206, 239, 255, 0) 0%, rgba(206, 239, 255, .27) 30%, rgba(206, 239, 255, .27) 70%, rgba(206, 239, 255, 0) 100%);
}
.kp-copy {
  position: relative;
  z-index: 4;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  margin-left: 131px;
  padding-right: 16px;
  pointer-events: none;
}
.kp-kicker {
  display: flex;
  align-items: center;
  gap: 5px;
  overflow: hidden;
  color: rgba(201, 235, 255, .72);
  font-size: 9.5px;
  font-weight: 700;
  line-height: 11px;
  letter-spacing: .13em;
  text-transform: uppercase;
  white-space: nowrap;
}
.kp-kicker::before {
  content: "";
  flex: none;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--kp-accent);
  box-shadow: 0 0 6px rgba(var(--kp-accent-rgb), .85);
}
.kp-label {
  display: block;
  overflow: hidden;
  color: #f4fbff;
  font-size: clamp(12px, 4.2cqw, 15px);
  font-weight: 600;
  line-height: 19px;
  letter-spacing: .01em;
  white-space: nowrap;
  text-overflow: ellipsis;
  text-shadow: 0 1px 8px rgba(0, 10, 25, .35);
}
.kp-waves {
  position: absolute;
  inset: 0;
  z-index: 3;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
}
.kp-wave {
  position: absolute;
  bottom: -2px;
  left: 0;
  display: block;
  width: 200%;
  height: 25px;
  animation: kp-tide var(--kp-tide, 18s) linear infinite;
  will-change: transform;
}
.kp-wave--near {
  bottom: -3px;
  height: 19px;
  animation-duration: var(--kp-near-tide, 12s);
  animation-direction: reverse;
}
@container kit-pulse (max-width: 332px) {
  .kp-copy,
  .kp-divider {
    display: none;
  }
  .kp-scene {
    left: 50%;
    top: 50%;
    width: min(116px, calc(100cqw - 12px));
    height: auto;
    aspect-ratio: 120 / 50;
    transform: translate(-50%, -50%);
  }
}

@keyframes kp-tide {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
@keyframes kp-rise {
  0% { transform: translate3d(0, 0, 0) scale(.6); opacity: 0; }
  12% { opacity: .72; }
  68% { opacity: .52; }
  100% { transform: translate3d(var(--kp-drift, 3px), -64px, 0) scale(1.05); opacity: 0; }
}
@keyframes kp-swim {
  0%, 100% { transform: translate(-3px, 1px) rotate(-4deg); }
  50% { transform: translate(2.5px, -1px) rotate(2.8deg); }
}
@keyframes kp-breathe {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-.5px) scale(1.025); }
}
@keyframes kp-shiver {
  0%, 100% { transform: translateX(-.5px) rotate(-1deg); }
  50% { transform: translateX(.8px) rotate(.7deg); }
}
@keyframes kp-aura-rest {
  0%, 100% { opacity: .34; }
  50% { opacity: .48; }
}
@keyframes kp-aura-pulse {
  0%, 100% { opacity: .56; }
  50% { opacity: .88; }
}
@keyframes kp-tail-swim {
  from { transform: rotate(-5deg); }
  to { transform: rotate(5deg); }
}
@keyframes kp-tail-rest {
  from { transform: rotate(-1.6deg); }
  to { transform: rotate(1.4deg); }
}
@keyframes kp-fin-swim {
  from { transform: rotate(-7deg); }
  to { transform: rotate(5deg); }
}
@keyframes kp-fin-rest {
  from { transform: rotate(-2deg); }
  to { transform: rotate(1.5deg); }
}
@keyframes kp-dorsal-swim {
  0%, 100% { transform: rotate(1.8deg); }
  50% { transform: rotate(-1.2deg); }
}
@keyframes kp-spout {
  from { transform: scale(.93); opacity: .78; }
  to { transform: scale(1.07); opacity: 1; }
}
@keyframes kp-spout-rest {
  from { transform: scale(.96); opacity: .74; }
  to { transform: scale(1.03); opacity: .93; }
}
@keyframes kp-tremble {
  0%, 100% { transform: translate3d(0, 0, 0); }
  20% { transform: translate3d(-.7px, .25px, 0); }
  40% { transform: translate3d(.6px, -.2px, 0); }
  60% { transform: translate3d(-.45px, -.1px, 0); }
  80% { transform: translate3d(.55px, .15px, 0); }
}

@media (max-width: 720px) {
  .kp-root {
    flex-basis: 90px;
    width: 90px;
    min-width: 64px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .kp-root,
  .kp-root *,
  .kp-root *::before,
  .kp-root *::after {
    animation: none !important;
    transition: none !important;
  }
  .kp-root.kp-running .kp-swimmer {
    transform: translate(2px, -.5px) rotate(-2deg);
  }
  .kp-root.kp-failed .kp-swimmer {
    transform: rotate(1deg);
  }
  .kp-root.kp-running .kp-fin {
    transform: rotate(-5deg);
  }
  .kp-root.kp-running .kp-tail {
    transform: rotate(-3deg);
  }
  .kp-bubble {
    top: var(--kp-top);
    bottom: auto;
    opacity: .46;
  }
  .kp-root.kp-running .kp-bubble {
    opacity: .66;
  }
}
`

    return {
      inject: ['slots', 'locale', 'uiSession', 'uiSession.sessionStatus'],
      apply(ctx) {
        for (const [locale, copy] of Object.entries(COPY_BY_LOCALE)) {
          ctx.effect(
            () => ctx.locale.register(NS, locale, copy),
            `kit-pulse: ${locale} copy`,
          )
        }
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'kit-pulse',
          order: 20,
          locale: NS,
          label: () => ctx.locale.bind(NS)('dock.label'),
        }, KitPulse))
      },
    }
  },
})
