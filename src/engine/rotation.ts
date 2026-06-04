import type { CooldownMap, Exercise } from '../types'

// ============================================================
// 智能轮换 —— 解决"每次推荐都一样"的核心
// 思路：记录每个动作最近被使用的日期，生成时优先挑选"冷却期之外"的动作，
//       从而保证同样的训练目标下，动作不断变化。
// ============================================================

const RECENT_KEEP = 6 // 每个动作最多保留最近 6 条使用记录

// 给动作打分：越久没用分越高（优先选），并加入随机扰动避免每次顺序一致
export function scoreExercise(
  ex: Exercise,
  cooldown: CooldownMap,
): number {
  const recent = cooldown[ex.id] ?? []
  // 最近用过的次数越多，惩罚越大
  const penalty = recent.length * 100
  const randomness = Math.random() * 50
  return 1000 - penalty + randomness
}

// 从候选里挑选不重复的若干个，优先选冷却期外/久未使用的，并打散
export function pickRotated(
  candidates: Exercise[],
  count: number,
  cooldown: CooldownMap,
  excludeIds: Set<string>,
): Exercise[] {
  const pool = candidates.filter((e) => !excludeIds.has(e.id))
  if (pool.length === 0) return []

  const ranked = [...pool].sort(
    (a, b) => scoreExercise(b, cooldown) - scoreExercise(a, cooldown),
  )

  return ranked.slice(0, count)
}

// 在"同模式 + 器械可用"的候选里，换一个不同于当前的动作
export function pickReplacement(
  current: Exercise,
  candidates: Exercise[],
  cooldown: CooldownMap,
  usedIds: Set<string>,
): Exercise | null {
  const pool = candidates.filter(
    (e) => e.id !== current.id && !usedIds.has(e.id),
  )
  if (pool.length === 0) return null
  const ranked = pool.sort(
    (a, b) => scoreExercise(b, cooldown) - scoreExercise(a, cooldown),
  )
  return ranked[0]
}

// 记录一组动作的使用（生成或完成训练时调用）
export function recordUsage(
  cooldown: CooldownMap,
  exerciseIds: string[],
  date: string,
): CooldownMap {
  const next: CooldownMap = { ...cooldown }
  for (const id of exerciseIds) {
    const prev = next[id] ?? []
    next[id] = [date, ...prev].slice(0, RECENT_KEEP)
  }
  return next
}
