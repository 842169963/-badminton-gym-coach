import type {
  BodyPart,
  Category,
  Equipment,
  FocusTheme,
  Goal,
  Workout,
} from './types'

// 中文标签映射，集中管理便于全局复用

export const GOAL_LABEL: Record<Goal, string> = {
  badminton: '羽毛球表现',
  fatloss: '减脂',
  muscle: '增肌',
}

export const CATEGORY_LABEL: Record<Category, string> = {
  warmup: '热身',
  strength: '力量 / 增肌',
  badminton: '羽毛球专项',
  conditioning: '减脂有氧',
  cooldown: '放松',
}

export const CATEGORY_EMOJI: Record<Category, string> = {
  warmup: '🔥',
  strength: '💪',
  badminton: '🏸',
  conditioning: '⚡',
  cooldown: '🧘',
}

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  bodyweight: '徒手',
  barbell: '杠铃',
  dumbbell: '哑铃',
  band: '弹力带',
  machine: '器械（龙门/史密斯）',
  pullup: '单杠 / 双杠',
  kettlebell: '壶铃',
  cardio: '有氧设备（跑步机等）',
  ball: '药球',
  rope: '跳绳 / 绳梯',
}

export const THEME_LABEL: Record<FocusTheme, string> = {
  'lower-strength': '下肢力量日',
  'upper-strength': '上肢力量日',
  footwork: '步法敏捷日',
  power: '爆发力日',
  fatloss: '减脂冲刺日',
}

export const THEME_EMOJI: Record<FocusTheme, string> = {
  'lower-strength': '🦵',
  'upper-strength': '🙆',
  footwork: '👟',
  power: '🚀',
  fatloss: '🔥',
}

export const BODYPART_LABEL: Record<BodyPart, string> = {
  chest: '胸',
  back: '背',
  shoulders: '肩',
  legs: '腿',
  core: '腹 / 核心',
  arms: '手臂',
}

export const BODYPART_EMOJI: Record<BodyPart, string> = {
  chest: '🫁',
  back: '🔙',
  shoulders: '💪',
  legs: '🦵',
  core: '🧊',
  arms: '🦾',
}

// 训练标题（用于训练页/历史页表头）
export function workoutTitle(w: Workout): string {
  if (w.mode === 'split' && w.bodyPart) {
    const base = `练${BODYPART_LABEL[w.bodyPart]}`
    return w.attachBadminton ? `${base} + 羽球` : base
  }
  if (w.mode === 'focus' && w.theme) return THEME_LABEL[w.theme]
  return '完整训练'
}
