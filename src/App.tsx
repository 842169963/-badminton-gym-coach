import { useState } from 'react'
import { useAppStore } from './store/useAppStore'
import { Onboarding } from './pages/Onboarding'
import { Home } from './pages/Home'
import { WorkoutView } from './pages/Workout'
import { History } from './pages/History'
import { Settings } from './pages/Settings'
import type { Workout } from './types'

type Tab = 'home' | 'history' | 'settings'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: '训练', icon: '🏸' },
  { id: 'history', label: '历史', icon: '📈' },
  { id: 'settings', label: '设置', icon: '⚙️' },
]

export default function App() {
  const store = useAppStore()
  const [tab, setTab] = useState<Tab>('home')
  const [active, setActive] = useState<Workout | null>(null)

  // 首次使用：引导设置
  if (!store.profile.onboarded) {
    return <Onboarding store={store} />
  }

  // 训练进行中：全屏显示，隐藏底部导航
  if (active) {
    return (
      <WorkoutView
        store={store}
        workout={active}
        onFinish={() => {
          setActive(null)
          setTab('history')
        }}
        onCancel={() => setActive(null)}
      />
    )
  }

  return (
    <div className="min-h-full pb-20">
      {tab === 'home' && <Home store={store} onStart={setActive} />}
      {tab === 'history' && <History store={store} />}
      {tab === 'settings' && <Settings store={store} />}

      {/* 底部导航 */}
      <nav className="fixed inset-x-0 bottom-0 safe-bottom border-t border-slate-800 bg-slate-900/95 backdrop-blur">
        <div className="mx-auto grid max-w-md grid-cols-3">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex flex-col items-center gap-0.5 py-3 text-xs ${
                tab === t.id ? 'text-brand' : 'text-slate-500'
              }`}
            >
              <span className="text-xl">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
