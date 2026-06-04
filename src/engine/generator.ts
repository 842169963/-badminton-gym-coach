import { EXERCISES } from '../data/exercises'
import { pickRotated } from './rotation'
import type {
  BodyPart,
  CooldownMap,
  Equipment,
  Exercise,
  FocusTheme,
  Goal,
  GoalWeights,
  Muscle,
  Pattern,
  UserProfile,
  Workout,
  WorkoutItem,
  WorkoutMode,
} from '../types'

// ============================================================
// 训练生成器
// - 完整模式：热身 → 力量/增肌 → 羽毛球专项 → 减脂有氧 → 放松
// - 专项模式：围绕选定主题加大相应动作比例
// 所有槽位都通过 rotation 的打分挑选，保证不重复。
// ============================================================

// 徒手类器械始终可用（即使用户没勾，也能在健身房地面完成）
const ALWAYS_AVAILABLE: Equipment[] = ['bodyweight']

function hasEquipment(ex: Exercise, available: Set<Equipment>): boolean {
  // 动作的器械需求里，只要有一种是可用的即可
  return ex.equipment.some(
    (eq) => available.has(eq) || ALWAYS_AVAILABLE.includes(eq),
  )
}

interface Slot {
  patterns?: Pattern[] // 限定动作模式（任一匹配）
  categories: Exercise['category'][]
  goals?: Goal[] // 限定目标（任一匹配）
  primaryMuscles?: Muscle[] // 限定"主练肌群"（动作 muscles 的第一项）
  count: number
}

function buildCandidates(
  slot: Slot,
  available: Set<Equipment>,
): Exercise[] {
  return EXERCISES.filter((ex) => {
    if (!slot.categories.includes(ex.category)) return false
    if (slot.patterns && !slot.patterns.includes(ex.pattern)) return false
    if (slot.goals && !slot.goals.some((g) => ex.goals.includes(g))) return false
    if (slot.primaryMuscles && !slot.primaryMuscles.includes(ex.muscles[0]))
      return false
    if (!hasEquipment(ex, available)) return false
    return true
  })
}

function fillSlot(
  slot: Slot,
  available: Set<Equipment>,
  cooldown: CooldownMap,
  used: Set<string>,
): Exercise[] {
  const candidates = buildCandidates(slot, available)
  const picked = pickRotated(candidates, slot.count, cooldown, used)
  picked.forEach((e) => used.add(e.id))
  return picked
}

// ---- 完整模式骨架 ----
function fullModeSlots(weights: GoalWeights): Slot[] {
  // 力量动作数量随"增肌"权重提高
  const strengthCount = weights.muscle >= 50 ? 4 : 3
  // 有氧数量随"减脂"权重提高
  const conditioningCount = weights.fatloss >= 50 ? 2 : 1

  return [
    { categories: ['warmup'], count: 2 },
    {
      categories: ['strength'],
      patterns: ['squat', 'hinge', 'lunge'],
      count: 2,
    },
    {
      categories: ['strength'],
      patterns: ['push', 'pull', 'press', 'carry', 'core'],
      count: strengthCount - 2,
    },
    {
      categories: ['badminton'],
      // 偏向用户主目标里的羽毛球；若羽毛球权重高，多给一个
      count: weights.badminton >= 50 ? 3 : 2,
      goals: ['badminton'],
    },
    { categories: ['conditioning'], count: conditioningCount },
    { categories: ['cooldown'], count: 1 },
  ]
}

// ---- 专项模式骨架 ----
function focusModeSlots(theme: FocusTheme): Slot[] {
  const warmup: Slot = { categories: ['warmup'], count: 2 }
  const cooldown: Slot = { categories: ['cooldown'], count: 1 }

  switch (theme) {
    case 'lower-strength':
      return [
        warmup,
        { categories: ['strength'], patterns: ['squat'], count: 1 },
        { categories: ['strength'], patterns: ['hinge'], count: 1 },
        { categories: ['strength'], patterns: ['lunge'], count: 1 },
        { categories: ['badminton'], patterns: ['jump'], count: 1 },
        { categories: ['strength'], patterns: ['core'], count: 1 },
        cooldown,
      ]
    case 'upper-strength':
      return [
        warmup,
        { categories: ['strength'], patterns: ['pull'], count: 2 },
        { categories: ['strength'], patterns: ['push', 'press'], count: 2 },
        { categories: ['badminton'], patterns: ['shoulder-health'], count: 1 },
        { categories: ['strength'], patterns: ['carry'], count: 1 },
        cooldown,
      ]
    case 'footwork':
      return [
        warmup,
        { categories: ['badminton'], patterns: ['footwork'], count: 2 },
        { categories: ['badminton'], patterns: ['agility'], count: 2 },
        { categories: ['badminton'], patterns: ['jump'], count: 1 },
        { categories: ['strength'], patterns: ['core'], count: 1 },
        cooldown,
      ]
    case 'power':
      return [
        warmup,
        { categories: ['badminton'], patterns: ['jump'], count: 2 },
        { categories: ['badminton'], patterns: ['rotation'], count: 1 },
        { categories: ['strength'], patterns: ['hinge', 'squat'], count: 1 },
        { categories: ['badminton'], patterns: ['shoulder-health'], count: 1 },
        cooldown,
      ]
    case 'fatloss':
      return [
        warmup,
        { categories: ['conditioning'], patterns: ['hiit'], count: 3 },
        { categories: ['badminton'], patterns: ['footwork', 'agility'], count: 2 },
        { categories: ['conditioning'], patterns: ['steady'], count: 1 },
        cooldown,
      ]
  }
}

// ---- 部位分化模式 ----
// 每个部位：主练肌群（按 muscles[0] 判定）+ 可附加的羽毛球专项动作模式
const BODY_PART_CONFIG: Record<
  BodyPart,
  { primary: Muscle[]; badminton: Pattern[] }
> = {
  chest: { primary: ['chest'], badminton: ['jump', 'rotation'] },
  back: { primary: ['back'], badminton: ['shoulder-health', 'rotation'] },
  shoulders: { primary: ['shoulders'], badminton: ['shoulder-health'] },
  legs: { primary: ['legs', 'glutes'], badminton: ['jump', 'footwork'] },
  core: { primary: ['core'], badminton: ['rotation', 'agility'] },
  arms: { primary: ['arms', 'forearm'], badminton: ['shoulder-health'] },
}

function splitModeSlots(
  bodyPart: BodyPart,
  attachBadminton: boolean,
  weights: GoalWeights,
): Slot[] {
  const cfg = BODY_PART_CONFIG[bodyPart]
  const slots: Slot[] = [
    { categories: ['warmup'], count: 2 },
    // 主练部位：4 个动作（核心日动作偏小，给 5 个）
    {
      categories: ['strength'],
      primaryMuscles: cfg.primary,
      count: bodyPart === 'core' ? 5 : 4,
    },
  ]

  // 附加羽毛球专项（用户可选开关）
  if (attachBadminton) {
    slots.push({
      categories: ['badminton'],
      patterns: cfg.badminton,
      count: 2,
    })
  }

  // 减脂权重高时补一段有氧收尾
  if (weights.fatloss >= 50) {
    slots.push({ categories: ['conditioning'], count: 1 })
  }

  slots.push({ categories: ['cooldown'], count: 1 })
  return slots
}

export interface GenInput {
  mode: WorkoutMode
  theme?: FocusTheme
  bodyPart?: BodyPart
  attachBadminton?: boolean
  profile: UserProfile
  cooldown: CooldownMap
}

export function generateWorkout(input: GenInput): Workout {
  const available = new Set<Equipment>([
    ...input.profile.equipment,
    ...ALWAYS_AVAILABLE,
  ])
  const used = new Set<string>()

  const attachBadminton = input.attachBadminton ?? true
  let slots: Slot[]
  if (input.mode === 'full') {
    slots = fullModeSlots(input.profile.weights)
  } else if (input.mode === 'split') {
    slots = splitModeSlots(
      input.bodyPart ?? 'chest',
      attachBadminton,
      input.profile.weights,
    )
  } else {
    slots = focusModeSlots(input.theme ?? 'lower-strength')
  }

  const exercises: Exercise[] = []
  for (const slot of slots) {
    exercises.push(...fillSlot(slot, available, input.cooldown, used))
  }

  const items: WorkoutItem[] = exercises.map((exercise) => ({
    exercise,
    done: false,
  }))

  return {
    id: `w-${Date.now()}`,
    date: new Date().toISOString(),
    mode: input.mode,
    theme: input.theme,
    bodyPart: input.bodyPart,
    attachBadminton: input.mode === 'split' ? attachBadminton : undefined,
    items,
  }
}

// 为"换一个"提供同模式 + 器械可用的候选
export function replacementCandidates(
  current: Exercise,
  profile: UserProfile,
): Exercise[] {
  const available = new Set<Equipment>([
    ...profile.equipment,
    ...ALWAYS_AVAILABLE,
  ])
  return EXERCISES.filter(
    (ex) =>
      ex.category === current.category &&
      ex.pattern === current.pattern &&
      hasEquipment(ex, available),
  )
}
