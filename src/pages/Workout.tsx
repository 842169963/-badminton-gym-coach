import { useMemo, useState } from 'react'
import type { AppStore } from '../store/useAppStore'
import type { Category, Workout, WorkoutItem } from '../types'
import { ExerciseCard } from '../components/ExerciseCard'
import { CATEGORY_LABEL, workoutTitle } from '../labels'
import { replacementCandidates } from '../engine/generator'
import { pickReplacement } from '../engine/rotation'

const CATEGORY_ORDER: Category[] = [
  'warmup',
  'strength',
  'badminton',
  'conditioning',
  'cooldown',
]

export function WorkoutView({
  store,
  workout,
  onFinish,
  onCancel,
}: {
  store: AppStore
  workout: Workout
  onFinish: () => void
  onCancel: () => void
}) {
  const [items, setItems] = useState<WorkoutItem[]>(workout.items)

  const doneCount = items.filter((i) => i.done).length
  const progress = Math.round((doneCount / items.length) * 100)

  const grouped = useMemo(() => {
    const map = new Map<Category, WorkoutItem[]>()
    for (const cat of CATEGORY_ORDER) {
      const group = items.filter((i) => i.exercise.category === cat)
      if (group.length) map.set(cat, group)
    }
    return map
  }, [items])

  function update(index: number, patch: Partial<WorkoutItem>) {
    setItems((list) =>
      list.map((it, i) => (i === index ? { ...it, ...patch } : it)),
    )
  }

  function replace(index: number) {
    const current = items[index].exercise
    const candidates = replacementCandidates(current, store.profile)
    const usedIds = new Set(items.map((i) => i.exercise.id))
    const next = pickReplacement(current, candidates, store.cooldown, usedIds)
    if (!next) return
    update(index, { exercise: next, done: false, note: undefined })
  }

  function finish() {
    store.completeWorkout({ ...workout, items })
    onFinish()
  }

  return (
    <div className="mx-auto max-w-md px-5 pb-32 pt-5">
      <div className="flex items-center justify-between">
        <button onClick={onCancel} className="text-sm text-slate-400">
          ← 返回
        </button>
        <span className="text-sm text-slate-400">{workoutTitle(workout)}</span>
      </div>

      {/* 进度条 */}
      <div className="mt-4">
        <div className="flex justify-between text-sm text-slate-300">
          <span>完成进度</span>
          <span>
            {doneCount}/{items.length}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-700">
          <div
            className="h-full bg-brand transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {[...grouped.entries()].map(([cat, group]) => (
        <section key={cat} className="mt-6">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-400">
            {CATEGORY_LABEL[cat]}
          </h2>
          <div className="space-y-3">
            {group.map((item) => {
              const index = items.indexOf(item)
              return (
                <ExerciseCard
                  key={item.exercise.id + index}
                  exercise={item.exercise}
                  done={item.done}
                  note={item.note}
                  onToggleDone={() => update(index, { done: !item.done })}
                  onReplace={() => replace(index)}
                  onNoteChange={(v) => update(index, { note: v })}
                />
              )
            })}
          </div>
        </section>
      ))}

      {/* 底部完成栏 */}
      <div className="fixed inset-x-0 bottom-0 safe-bottom border-t border-slate-700 bg-slate-900/95 px-5 py-3 backdrop-blur">
        <div className="mx-auto max-w-md">
          <button
            onClick={finish}
            className="w-full rounded-2xl bg-brand py-4 text-lg font-bold text-slate-900 active:bg-brand-dark"
          >
            ✅ 完成训练并保存
          </button>
        </div>
      </div>
    </div>
  )
}
