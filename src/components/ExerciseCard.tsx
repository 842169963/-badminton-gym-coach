import type { Exercise } from '../types'
import { CATEGORY_EMOJI } from '../labels'

interface Props {
  exercise: Exercise
  done?: boolean
  note?: string
  onToggleDone?: () => void
  onReplace?: () => void
  onNoteChange?: (v: string) => void
  // 紧凑模式：用于历史等只读展示
  compact?: boolean
}

export function ExerciseCard({
  exercise,
  done,
  note,
  onToggleDone,
  onReplace,
  onNoteChange,
  compact,
}: Props) {
  return (
    <div
      className={`rounded-2xl border p-4 transition ${
        done
          ? 'border-brand/60 bg-brand/10'
          : 'border-slate-700 bg-slate-800/60'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-lg">{CATEGORY_EMOJI[exercise.category]}</span>
            <h3 className="truncate text-base font-semibold text-slate-100">
              {exercise.name}
            </h3>
          </div>
          <p className="mt-1 text-sm font-medium text-brand">{exercise.sets}</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-300">
            {exercise.cues}
          </p>
        </div>
        {onToggleDone && (
          <button
            onClick={onToggleDone}
            aria-label="完成"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-lg ${
              done
                ? 'border-brand bg-brand text-slate-900'
                : 'border-slate-600 text-slate-400'
            }`}
          >
            ✓
          </button>
        )}
      </div>

      {!compact && (
        <div className="mt-3 flex items-center gap-2">
          {onNoteChange && (
            <input
              value={note ?? ''}
              onChange={(e) => onNoteChange(e.target.value)}
              placeholder="记录重量 / 次数，如 20kg×12"
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:border-brand focus:outline-none"
            />
          )}
          {onReplace && (
            <button
              onClick={onReplace}
              className="shrink-0 rounded-xl border border-slate-600 px-3 py-2 text-sm text-slate-300 active:bg-slate-700"
            >
              🔄 换一个
            </button>
          )}
        </div>
      )}

      {compact && note && (
        <p className="mt-2 text-sm text-slate-400">记录：{note}</p>
      )}
    </div>
  )
}
