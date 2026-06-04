import type { AppStore } from '../store/useAppStore'
import type { Equipment, Goal } from '../types'
import { EQUIPMENT_LABEL, GOAL_LABEL } from '../labels'

const GOALS: Goal[] = ['badminton', 'fatloss', 'muscle']
const EQUIPMENT_OPTIONS: Equipment[] = [
  'barbell',
  'dumbbell',
  'machine',
  'pullup',
  'band',
  'kettlebell',
  'cardio',
  'ball',
  'rope',
]

export function Settings({ store }: { store: AppStore }) {
  const { profile, updateProfile } = store

  function setWeight(g: Goal, v: number) {
    updateProfile({ weights: { ...profile.weights, [g]: v } })
  }

  function toggleEquip(eq: Equipment) {
    const has = profile.equipment.includes(eq)
    updateProfile({
      equipment: has
        ? profile.equipment.filter((e) => e !== eq)
        : [...profile.equipment, eq],
    })
  }

  return (
    <div className="mx-auto max-w-md px-5 py-6">
      <h1 className="text-2xl font-bold text-slate-100">设置</h1>

      <section className="mt-6">
        <h2 className="text-lg font-semibold text-slate-200">目标偏好</h2>
        <div className="mt-3 space-y-4">
          {GOALS.map((g) => (
            <div key={g}>
              <div className="flex justify-between text-sm">
                <span className="text-slate-200">{GOAL_LABEL[g]}</span>
                <span className="text-brand">{profile.weights[g]}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={10}
                value={profile.weights[g]}
                onChange={(e) => setWeight(g, Number(e.target.value))}
                className="mt-2 w-full accent-brand"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-slate-200">可用器械</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {EQUIPMENT_OPTIONS.map((eq) => {
            const on = profile.equipment.includes(eq)
            return (
              <button
                key={eq}
                onClick={() => toggleEquip(eq)}
                className={`rounded-full border px-4 py-2 text-sm ${
                  on
                    ? 'border-brand bg-brand/15 text-brand'
                    : 'border-slate-600 text-slate-400'
                }`}
              >
                {EQUIPMENT_LABEL[eq]}
              </button>
            )
          })}
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-700 bg-slate-800/40 p-4">
        <h2 className="text-lg font-semibold text-slate-200">
          🤖 AI 个性化（即将上线）
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          目前由内置动作库 + 智能轮换为你生成训练，已能保证不重复、含羽毛球专项。
          将来接入 Claude / GPT 后，在这里填入 API key
          即可获得更个性化的方案与训练中问答。
        </p>
        <input
          disabled
          placeholder="API key（功能开发中）"
          className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-900/40 px-3 py-2 text-sm text-slate-500"
        />
      </section>

      <section className="mt-8">
        <button
          onClick={() => {
            if (confirm('确定清空所有训练历史和动作轮换记录吗？')) {
              store.clearHistory()
            }
          }}
          className="w-full rounded-2xl border border-red-500/40 py-3 text-sm font-semibold text-red-400 active:bg-red-500/10"
        >
          清空训练历史
        </button>
      </section>
    </div>
  )
}
