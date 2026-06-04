import { useCallback, useEffect, useState } from 'react'
import type { CooldownMap, UserProfile, Workout } from '../types'
import { recordUsage } from '../engine/rotation'

// ============================================================
// 全局状态 + localStorage 持久化
// 存三类数据：用户配置、训练历史、动作冷却记录。
// 用简单的 useState + localStorage，项目规模不需要 Redux。
// ============================================================

const KEYS = {
  profile: 'bfc.profile',
  history: 'bfc.history',
  cooldown: 'bfc.cooldown',
} as const

const DEFAULT_PROFILE: UserProfile = {
  weights: { badminton: 60, fatloss: 50, muscle: 50 },
  equipment: ['barbell', 'dumbbell', 'machine', 'pullup', 'band', 'cardio'],
  onboarded: false,
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* 忽略写入失败（如隐私模式） */
  }
}

export function useAppStore() {
  const [profile, setProfile] = useState<UserProfile>(() =>
    load(KEYS.profile, DEFAULT_PROFILE),
  )
  const [history, setHistory] = useState<Workout[]>(() =>
    load(KEYS.history, [] as Workout[]),
  )
  const [cooldown, setCooldown] = useState<CooldownMap>(() =>
    load(KEYS.cooldown, {} as CooldownMap),
  )

  useEffect(() => save(KEYS.profile, profile), [profile])
  useEffect(() => save(KEYS.history, history), [history])
  useEffect(() => save(KEYS.cooldown, cooldown), [cooldown])

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setProfile((p) => ({ ...p, ...patch }))
  }, [])

  // 完成训练：写入历史，并把动作记入冷却（影响后续轮换）
  const completeWorkout = useCallback((workout: Workout) => {
    const ids = workout.items.map((i) => i.exercise.id)
    setCooldown((cd) => recordUsage(cd, ids, workout.date))
    setHistory((h) => [workout, ...h].slice(0, 100))
  }, [])

  const clearHistory = useCallback(() => {
    setHistory([])
    setCooldown({})
  }, [])

  return {
    profile,
    history,
    cooldown,
    updateProfile,
    completeWorkout,
    clearHistory,
  }
}

export type AppStore = ReturnType<typeof useAppStore>
