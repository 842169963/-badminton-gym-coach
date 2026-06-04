// 核心类型定义

export type Goal = 'badminton' | 'fatloss' | 'muscle'

export type Category =
  | 'warmup'
  | 'strength'
  | 'badminton'
  | 'conditioning'
  | 'cooldown'

export type Equipment =
  | 'bodyweight' // 徒手
  | 'barbell' // 杠铃
  | 'dumbbell' // 哑铃
  | 'band' // 弹力带
  | 'machine' // 器械（龙门/史密斯等基础）
  | 'pullup' // 单杠
  | 'kettlebell' // 壶铃
  | 'cardio' // 有氧设备（跑步机等）
  | 'ball' // 药球
  | 'rope' // 跳绳/绳梯

export type Muscle =
  | 'legs'
  | 'glutes'
  | 'back'
  | 'chest'
  | 'shoulders'
  | 'arms'
  | 'core'
  | 'forearm'
  | 'fullbody'
  | 'cardio'

// 动作模式：同一模式下的动作可互相替换，保证刺激一致而动作常新
export type Pattern =
  | 'squat'
  | 'hinge'
  | 'lunge'
  | 'push'
  | 'pull'
  | 'press'
  | 'carry'
  | 'jump' // 爆发力/纵跳
  | 'footwork' // 步法
  | 'agility' // 灵敏反应
  | 'rotation' // 旋转核心
  | 'shoulder-health' // 肩袖/挥拍链
  | 'core'
  | 'hiit'
  | 'steady' // 匀速有氧
  | 'mobility' // 热身/灵活性

export interface Exercise {
  id: string
  name: string
  category: Category
  goals: Goal[]
  muscles: Muscle[]
  equipment: Equipment[]
  pattern: Pattern
  sets: string // 建议组次，如 "4 组 × 8-12"
  cues: string // 要点 + 对羽毛球的作用
  intensity: 1 | 2 | 3
}

export type WorkoutMode = 'full' | 'focus' | 'split'

// 专项模式主题
export type FocusTheme =
  | 'lower-strength'
  | 'upper-strength'
  | 'footwork'
  | 'power'
  | 'fatloss'

// 部位分化：按肌群单独练（健美式分化）
export type BodyPart =
  | 'chest' // 胸
  | 'back' // 背
  | 'shoulders' // 肩
  | 'legs' // 腿
  | 'core' // 腹/核心
  | 'arms' // 手臂

export interface WorkoutItem {
  exercise: Exercise
  // 训练中记录
  done: boolean
  note?: string // 用户填的重量/次数等
}

export interface Workout {
  id: string
  date: string // ISO
  mode: WorkoutMode
  theme?: FocusTheme
  bodyPart?: BodyPart
  attachBadminton?: boolean
  items: WorkoutItem[]
}

// 目标权重 0-100
export interface GoalWeights {
  badminton: number
  fatloss: number
  muscle: number
}

export interface UserProfile {
  weights: GoalWeights
  equipment: Equipment[] // 可用器械
  onboarded: boolean
}

// 动作冷却记录：动作 id -> 最近使用的 ISO 日期数组（最新在前）
export type CooldownMap = Record<string, string[]>
