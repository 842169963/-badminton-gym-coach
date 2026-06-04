import { useState } from 'react'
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

export function Onboarding({ store }: { store: AppStore }) {
  const [weights, setWeights] = useState(store.profile.weights)
  const [equipment, setEquipment] = useState<Equipment[]>(
    store.profile.equipment,
  )

  function toggleEquip(eq: Equipment) {
    setEquipment((list) =>
      list.includes(eq) ? list.filter((e) => e !== eq) : [...list, eq],
    )
  }

  function finish() {
    store.updateProfile({ weights, equipment, onboarded: true })
  }

  return (
    <div className="mx-auto max-w-md px-5 py-8">
      <h1 className="text-2xl font-bold text-slate-100">
        🏸 欢迎使用羽球健身助手
      </h1>
      <p className="mt-2 text-slate-400">
        先做两步设置，之后每次都为你生成<strong className="text-brand">不重复</strong>
        的训练。
      </p>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-slate-200">
          1. 你的目标偏好
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          拖动滑块，决定各类动作的占比。
        </p>
        <div className="mt-4 space-y-5">
          {GOALS.map((g) => (
            <div key={g}>
              <div className="flex justify-between text-sm">
                <span className="text-slate-200">{GOAL_LABEL[g]}</span>
                <span className="text-brand">{weights[g]}</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={10}
                value={weights[g]}
                onChange={(e) =>
                  setWeights((w) => ({ ...w, [g]: Number(e.target.value) }))
                }
                className="mt-2 w-full accent-brand"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-slate-200">
          2. 你健身房有的器械
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          只勾你能用到的，徒手动作始终可用。
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {EQUIPMENT_OPTIONS.map((eq) => {
            const on = equipment.includes(eq)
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

      <button
        onClick={finish}
        className="mt-10 w-full rounded-2xl bg-brand py-4 text-lg font-bold text-slate-900 active:bg-brand-dark"
      >
        开始训练 →
      </button>
    </div>
  )
}
