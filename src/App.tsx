import { useState } from 'react'
import type { Exhibit, Era } from './data/exhibits'
import { exhibits, ERA_LABELS } from './data/exhibits'
import './App.css'

type Screen = 'museum' | 'exhibit'

const RARITY_LABELS = ['', '★ ありふれた', '★★ 珍しい', '★★★ 伝説的']
const RARITY_CLASSES = ['', 'rarity-common', 'rarity-rare', 'rarity-legendary']

const ERA_ORDER: Era[] = ['ancient', 'classic', 'modern', 'contemporary']

export default function App() {
  const [screen, setScreen] = useState<Screen>('museum')
  const [selectedExhibit, setSelectedExhibit] = useState<Exhibit | null>(null)
  const [filterEra, setFilterEra] = useState<Era | 'all'>('all')
  const [filterRarity, setFilterRarity] = useState<0 | 1 | 2 | 3>(0)
  const [visited, setVisited] = useState<Set<string>>(new Set())
  const [showCode, setShowCode] = useState(false)
  const [showBug, setShowBug] = useState(false)
  const [showExplanation, setShowExplanation] = useState(false)

  const openExhibit = (exhibit: Exhibit) => {
    setSelectedExhibit(exhibit)
    setShowCode(false)
    setShowBug(false)
    setShowExplanation(false)
    setVisited(v => new Set([...v, exhibit.id]))
    setScreen('exhibit')
  }

  const filtered = exhibits.filter(e => {
    if (filterEra !== 'all' && e.era !== filterEra) return false
    if (filterRarity > 0 && e.rarity !== filterRarity) return false
    return true
  })

  const visitedCount = visited.size

  if (screen === 'exhibit' && selectedExhibit) {
    const ex = selectedExhibit
    const idx = exhibits.indexOf(ex)
    const prev = idx > 0 ? exhibits[idx - 1] : null
    const next = idx < exhibits.length - 1 ? exhibits[idx + 1] : null

    const codeLines = ex.code.split('\n')

    return (
      <div className="app">
        <header className="exhibit-header">
          <button className="back-btn" onClick={() => setScreen('museum')}>
            ← 博物館に戻る
          </button>
          <div className="exhibit-nav">
            <button
              className="nav-btn"
              disabled={!prev}
              onClick={() => prev && openExhibit(prev)}
            >
              ‹ 前
            </button>
            <span className="nav-pos">{idx + 1} / {exhibits.length}</span>
            <button
              className="nav-btn"
              disabled={!next}
              onClick={() => next && openExhibit(next)}
            >
              次 ›
            </button>
          </div>
        </header>

        <main className="exhibit-main">
          <div className="exhibit-placard">
            <div className="placard-top">
              <span className={`rarity-badge ${RARITY_CLASSES[ex.rarity]}`}>
                {RARITY_LABELS[ex.rarity]}
              </span>
              <span className="era-chip">{ERA_LABELS[ex.era]}</span>
            </div>

            <h1 className="exhibit-title">{ex.name}</h1>
            <p className="exhibit-name-en">{ex.nameEn}</p>

            <div className="exhibit-meta">
              <div className="meta-item">
                <span className="meta-label">発見年</span>
                <span className="meta-value">{ex.year}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">発掘場所</span>
                <span className="meta-value">{ex.origin}</span>
              </div>
            </div>

            <p className="exhibit-description">{ex.description}</p>

            <div className="tags">
              {ex.tags.map(tag => (
                <span key={tag} className="tag">#{tag}</span>
              ))}
            </div>
          </div>

          {/* コード展示 */}
          <section className="code-section">
            <button
              className="reveal-btn"
              onClick={() => setShowCode(c => !c)}
            >
              {showCode ? '▼ コードを隠す' : '▶ バグのコードを見る'}
            </button>
            {showCode && (
              <div className="code-display">
                <pre className="code-pre">
                  {codeLines.map((line, i) => (
                    <div
                      key={i}
                      className={`code-line ${i + 1 === ex.bugLine ? 'bug-line' : ''}`}
                    >
                      <span className="line-num">{i + 1}</span>
                      <span className="line-text">{line}</span>
                    </div>
                  ))}
                </pre>
                <p className="bug-line-hint">← 赤い行がバグの核心</p>
              </div>
            )}
          </section>

          {/* バグ解説 */}
          <section className="detail-section">
            <button
              className="reveal-btn"
              onClick={() => setShowBug(b => !b)}
            >
              {showBug ? '▼ 解説を隠す' : '▶ バグのメカニズムを解説'}
            </button>
            {showBug && (
              <div className="detail-card">
                <h3>バグのメカニズム</h3>
                <p>{ex.explanation}</p>
              </div>
            )}
          </section>

          {/* 影響と教訓 */}
          <section className="detail-section">
            <button
              className="reveal-btn"
              onClick={() => setShowExplanation(e => !e)}
            >
              {showExplanation ? '▼ 影響と教訓を隠す' : '▶ 実際の影響と教訓'}
            </button>
            {showExplanation && (
              <div className="detail-card impact-card">
                <h3>💥 実際の影響</h3>
                <p>{ex.impact}</p>
                <h3>📖 この遺物から学ぶ教訓</h3>
                <p className="lesson">{ex.lesson}</p>
              </div>
            )}
          </section>
        </main>
      </div>
    )
  }

  // Museum (home) screen
  return (
    <div className="app">
      <header className="museum-header">
        <div className="museum-title-block">
          <h1 className="museum-title">バグ考古学博物館</h1>
          <p className="museum-subtitle">Bug Archaeology Museum</p>
          <p className="museum-tagline">過去のバグを体験し、歴史から学ぶ</p>
        </div>
        <div className="visit-badge">
          <span className="visit-count">{visitedCount}</span>
          <span className="visit-label">/{exhibits.length} 展示物を閲覧</span>
        </div>
      </header>

      {/* フィルター */}
      <section className="filter-section">
        <div className="filter-row">
          <span className="filter-label">時代</span>
          <div className="filter-chips">
            <button
              className={`chip ${filterEra === 'all' ? 'active' : ''}`}
              onClick={() => setFilterEra('all')}
            >
              すべて
            </button>
            {ERA_ORDER.map(era => (
              <button
                key={era}
                className={`chip ${filterEra === era ? 'active' : ''}`}
                onClick={() => setFilterEra(era)}
              >
                {ERA_LABELS[era].split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
        <div className="filter-row">
          <span className="filter-label">希少度</span>
          <div className="filter-chips">
            {([0, 1, 2, 3] as const).map(r => (
              <button
                key={r}
                className={`chip ${filterRarity === r ? 'active' : ''}`}
                onClick={() => setFilterRarity(r)}
              >
                {r === 0 ? 'すべて' : RARITY_LABELS[r]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 展示物一覧 */}
      <main className="gallery">
        {ERA_ORDER.map(era => {
          const eraExhibits = filtered.filter(e => e.era === era)
          if (eraExhibits.length === 0) return null
          const shouldShow = filterEra === 'all' || filterEra === era
          if (!shouldShow) return null
          return (
            <section key={era} className="era-section">
              <h2 className="era-title">{ERA_LABELS[era]}</h2>
              <div className="exhibit-grid">
                {eraExhibits.map(exhibit => (
                  <button
                    key={exhibit.id}
                    className={`exhibit-card ${RARITY_CLASSES[exhibit.rarity]} ${visited.has(exhibit.id) ? 'visited' : ''}`}
                    onClick={() => openExhibit(exhibit)}
                  >
                    <div className="card-top">
                      <span className={`card-rarity ${RARITY_CLASSES[exhibit.rarity]}`}>
                        {'★'.repeat(exhibit.rarity)}
                      </span>
                      {visited.has(exhibit.id) && <span className="visited-mark">閲覧済</span>}
                    </div>
                    <div className="card-year">{exhibit.year}</div>
                    <h3 className="card-name">{exhibit.name}</h3>
                    <p className="card-name-en">{exhibit.nameEn}</p>
                    <p className="card-desc">{exhibit.description}</p>
                    <div className="card-origin">{exhibit.origin}</div>
                  </button>
                ))}
              </div>
            </section>
          )
        })}

        {filtered.length === 0 && (
          <div className="empty-state">
            <p>該当する展示物がありません</p>
          </div>
        )}
      </main>

      <footer className="museum-footer">
        <p>全 {exhibits.length} 件の展示物 — すべてのバグは実在した</p>
      </footer>
    </div>
  )
}
