import { generateWorkout, type GenInput } from '../engine/generator'
import type { Workout } from '../types'

// ============================================================
// AI 接口（预留）
// 当前用本地规则引擎实现 generate()，无需联网、不花钱。
// 将来要接 Claude/GPT：新增一个实现同接口的 provider，在设置里填 key 即可切换，
// 其余页面代码无需改动。
// ============================================================

export interface WorkoutProvider {
  name: string
  generate(input: GenInput): Promise<Workout>
  // 训练中问答，预留；本地实现暂返回提示
  ask(question: string): Promise<string>
}

export const localProvider: WorkoutProvider = {
  name: 'local',
  async generate(input) {
    return generateWorkout(input)
  },
  async ask() {
    return 'AI 问答功能即将上线：在设置里填入 API key 后即可获得个性化解答与训练调整。'
  },
}

// 当前激活的 provider（以后可根据设置切换为 claudeProvider）
export function getProvider(): WorkoutProvider {
  return localProvider
}
