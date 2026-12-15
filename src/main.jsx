import React, { Component, Suspense, lazy, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { create } from 'zustand'
import { sections } from './sections'
import Navigation from './Navigation'
import SitePage from './SitePage'
import './style.css'

const Experience = lazy(() => import('./Experience'))
const connection = navigator.connection
const compactModel = connection?.saveData === true
  || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType)
  || window.matchMedia('(pointer: coarse) and (max-width: 760px)').matches
  || navigator.deviceMemory <= 4
  || navigator.hardwareConcurrency <= 4
const modelFile = compactModel ? 'starry-night-lite.glb' : 'starry-night.glb'
const modelUrl = import.meta.env.BASE_URL + 'models/' + modelFile

const readPath = () => window.location.hash.slice(1) || '/'
const isScenePage = path => path === '/' || path === '/our-work'

if (isScenePage(readPath())) {
  const modelPreload = document.createElement('link')
  modelPreload.rel = 'preload'
  modelPreload.as = 'fetch'
  modelPreload.crossOrigin = 'anonymous'
  modelPreload.href = modelUrl
  document.head.append(modelPreload)
}

const useTour = create(set => ({
  active: 0,
  visit: 0,
  select: active => set(state => ({ active, visit: state.visit + 1 })),
}))

function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])
  return matches
}

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <div className="model-loading" role="status">The 3D scene could not be loaded.</div>
      : this.props.children
  }
}

function Exhibition({ home }) {
  const { active, visit, select } = useTour()
  const section = sections[active]
  const mobile = useMedia('(max-width: 760px)')
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)')

  return (
    <main className="stage" id="page-content" tabIndex={-1}
      aria-label={home ? 'Noor-e-Naqsh home' : 'Starry Night exhibition'}>
      <div className="viewer">
        <SceneBoundary>
          <Suspense fallback={<div className="model-loading" role="status">Loading diorama…</div>}>
            <Experience active={active} visit={visit} select={select} mobile={mobile}
              reducedMotion={reducedMotion} compactModel={compactModel} modelUrl={modelUrl} />
          </Suspense>
        </SceneBoundary>
      </div>

      <div className="tour-overlay">
        <div className="exhibit" key={active} aria-live="polite">
          <h1 className={home || active > 0 ? 'agency-headline' : undefined}>
            {active > 0 ? section.title : home ? 'Digital Growth & Technology Agency' : 'Starry Night'}
          </h1>
          <p className="intro">{home && active === 0
            ? 'Digital marketing, content production, and technology & AI. Select a service on the scene.'
            : section.intro ?? section.text}</p>
        </div>

      </div>
    </main>
  )
}

function App() {
  const [path, setPath] = useState(readPath)

  useEffect(() => {
    function navigate() {
      setPath(readPath())
    }

    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    if (!window.location.hash) return
    const [, , , item] = path.split('/')
    const target = (item && document.getElementById(item)) || document.getElementById('page-content')
    target.focus({ preventScroll: true })
    if (item && target.id === item) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [path])

  return (
    <>
      <Navigation path={path} />
      {isScenePage(path) ? <Exhibition home={path === '/'} /> : <SitePage key={path.split('/').slice(0, 3).join('/')} path={path} />}
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
