import type { AppStore } from '../store/useAppStore'
import { CATEGORY_EMOJI, workoutTitle } from '../labels'

export function History({ store }: { store: AppStore }) {
  const { history } = store

  return (
    <div className="mx-auto max-w-md px-5 py-6">
      <h1 className="text-2xl font-bold text-slate-100">训练历史</h1>

      {history.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-slate-700 bg-slate-800/40 p-6 text-center text-slate-400">
          还没有训练记录。完成一次训练后会显示在这里 💪
        </p>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Stat label="累计训练" value={`${history.length} 次`} />
            <Stat
              label="本周训练"
              value={`${countThisWeek(history.map((h) => h.date))} 次`}
            />
          </div>

          <div className="mt-6 space-y-3">
            {history.map((w) => (
              <details
                key={w.id}
                className="rounded-2xl border border-slate-700 bg-slate-800/40 p-4"
              >
                <summary className="flex cursor-pointer items-center justify-between text-slate-200">
                  <span className="font-semibold">
                    {new Date(w.date).toLocaleDateString('zh-CN', {
                      month: 'long',
                      day: 'numeric',
                      weekday: 'short',
                    })}
                  </span>
                  <span className="text-sm text-slate-400">
                    {workoutTitle(w)} · {w.items.length} 个动作
                  </span>
                </summary>
                <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
                  {w.items.map((it, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span>{CATEGORY_EMOJI[it.exercise.category]}</span>
                      <span className={it.done ? '' : 'text-slate-500'}>
                        {it.exercise.name}
                      </span>
                      {it.note && (
                        <span className="text-slate-500">— {it.note}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-800/40 p-4">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-bold text-brand">{value}</p>
    </div>
  )
}

function countThisWeek(dates: string[]): number {
  const now = new Date()
  const day = (now.getDay() + 6) % 7 // 周一为一周起点
  const monday = new Date(now)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(now.getDate() - day)
  return dates.filter((d) => new Date(d) >= monday).length
}
