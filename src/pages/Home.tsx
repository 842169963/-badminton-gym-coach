import { useState } from 'react'
import type { AppStore } from '../store/useAppStore'
import type { BodyPart, FocusTheme, Workout, WorkoutMode } from '../types'
import { getProvider } from '../ai/provider'
import {
  BODYPART_EMOJI,
  BODYPART_LABEL,
  THEME_EMOJI,
  THEME_LABEL,
} from '../labels'

const THEMES: FocusTheme[] = [
  'lower-strength',
  'upper-strength',
  'footwork',
  'power',
  'fatloss',
]

const BODY_PARTS: BodyPart[] = [
  'chest',
  'back',
  'shoulders',
  'legs',
  'core',
  'arms',
]

const MODES: { id: WorkoutMode; label: string }[] = [
  { id: 'full', label: '完整训练' },
  { id: 'split', label: '部位分化' },
  { id: 'focus', label: '专项训练' },
]

export function Home({
  store,
  onStart,
}: {
  store: AppStore
  onStart: (w: Workout) => void
}) {
  const [mode, setMode] = useState<WorkoutMode>('full')
  const [theme, setTheme] = useState<FocusTheme>('lower-strength')
  const [bodyPart, setBodyPart] = useState<BodyPart>('chest')
  const [attachBadminton, setAttachBadminton] = useState(true)
  const [loading, setLoading] = useState(false)

  async function generate() {
    setLoading(true)
    const provider = getProvider()
    const workout = await provider.generate({
      mode,
      theme: mode === 'focus' ? theme : undefined,
      bodyPart: mode === 'split' ? bodyPart : undefined,
      attachBadminton: mode === 'split' ? attachBadminton : undefined,
      profile: store.profile,
      cooldown: store.cooldown,
    })
    setLoading(false)
    onStart(workout)
  }

  const lastDate = store.history[0]?.date

  return (
    <div className="mx-auto max-w-md px-5 py-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">今天练什么 🏸</h1>
          <p className="mt-1 text-sm text-slate-400">
            {lastDate
              ? `上次训练：${new Date(lastDate).toLocaleDateString('zh-CN')}`
              : '还没有训练记录，开始第一次吧！'}
          </p>
        </div>
      </header>

      {/* 模式切换 */}
      <div className="mt-6 grid grid-cols-3 gap-1 rounded-2xl bg-slate-800/60 p-1">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`rounded-xl py-3 text-sm font-semibold ${
              mode === m.id ? 'bg-brand text-slate-900' : 'text-slate-300'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {mode === 'full' && (
        <p className="mt-4 rounded-2xl border border-slate-700 bg-slate-800/40 p-4 text-sm leading-relaxed text-slate-300">
          一次完整训练：
          <span className="text-slate-100">
            热身 → 力量/增肌 → 羽毛球专项 → 减脂有氧 → 放松
          </span>
          。动作会根据你的目标偏好与历史智能轮换，每次都不一样。
        </p>
      )}

      {mode === 'split' && (
        <div className="mt-4">
          <p className="text-sm text-slate-400">今天主练哪个部位：</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {BODY_PARTS.map((p) => (
              <button
                key={p}
                onClick={() => setBodyPart(p)}
                className={`flex flex-col items-center gap-1 rounded-2xl border py-4 ${
                  bodyPart === p
                    ? 'border-brand bg-brand/10'
                    : 'border-slate-700 bg-slate-800/40'
                }`}
              >
                <span className="text-2xl">{BODYPART_EMOJI[p]}</span>
                <span className="text-sm font-semibold text-slate-100">
                  {BODYPART_LABEL[p]}
                </span>
              </button>
            ))}
          </div>

          {/* 附加羽毛球专项 开关 */}
          <button
            onClick={() => setAttachBadminton((v) => !v)}
            className="mt-4 flex w-full items-center justify-between rounded-2xl border border-slate-700 bg-slate-800/40 p-4 text-left"
          >
            <div className="pr-3">
              <p className="font-semibold text-slate-100">附加羽毛球专项动作 🏸</p>
              <p className="mt-0.5 text-xs text-slate-400">
                {attachBadminton
                  ? `练完${BODYPART_LABEL[bodyPart]}后，补 2 个相关的羽毛球专项`
                  : '只练目标肌群，不加羽毛球动作'}
              </p>
            </div>
            <span
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                attachBadminton ? 'bg-brand' : 'bg-slate-600'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                  attachBadminton ? 'left-6' : 'left-1'
                }`}
              />
            </span>
          </button>
        </div>
      )}

      {mode === 'focus' && (
        <div className="mt-4">
          <p className="text-sm text-slate-400">选择今天的重点：</p>
          <div className="mt-3 grid grid-cols-1 gap-2">
            {THEMES.map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`flex items-center gap-3 rounded-2xl border p-3 text-left ${
                  theme === t
                    ? 'border-brand bg-brand/10'
                    : 'border-slate-700 bg-slate-800/40'
                }`}
              >
                <span className="text-2xl">{THEME_EMOJI[t]}</span>
                <span className="font-semibold text-slate-100">
                  {THEME_LABEL[t]}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={generate}
        disabled={loading}
        className="mt-8 w-full rounded-2xl bg-brand py-4 text-lg font-bold text-slate-900 active:bg-brand-dark disabled:opacity-60"
      >
        {loading ? '生成中…' : '⚡ 生成今日训练'}
      </button>
    </div>
  )
}
