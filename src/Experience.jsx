import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, useGLTF, OrbitControls, useProgress } from '@react-three/drei'
import { Box3, Vector3 } from 'three'
import { sections } from './sections'
import { serviceItemPath } from './services'
import NightBloom from './NightBloom'
import { addVillageDetails } from './villageMaterial'

const initialCamera = { fov: 51, position: sections[0].position, near: 0.025, far: 60 }
const TRAVEL_DURATION = 1650
const LABEL_REVEAL = 0.36
function easeTravel(progress) {
  return progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
}

function setBrushColors(shader) {
  // The Tilt Brush palette in this export is display-encoded.
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <color_fragment>',
    `#if defined( USE_COLOR_ALPHA )
      diffuseColor *= sRGBTransferEOTF(vColor);
    #elif defined( USE_COLOR )
      diffuseColor.rgb *= sRGBTransferEOTF(vec4(vColor, 1.0)).rgb;
    #endif
    vec3 brushColor = sRGBTransferOETF(vec4(diffuseColor.rgb, 1.0)).rgb;
    float brushLuma = dot(brushColor, vec3(0.2126, 0.7152, 0.0722));
    vec3 brushChroma = brushColor - vec3(brushLuma);
    float positive = max(max(brushChroma.r, brushChroma.g), brushChroma.b);
    float negative = -min(min(brushChroma.r, brushChroma.g), brushChroma.b);
    float gamutLimit = min((1.0 - brushLuma) / max(positive, 0.0001),
      brushLuma / max(negative, 0.0001));
    vec3 saturated = vec3(brushLuma) + brushChroma * min(1.38, gamutLimit);
    diffuseColor.rgb = sRGBTransferEOTF(vec4(saturated, 1.0)).rgb;`,
  )
}

function setVillageMaterial(shader) {
  setBrushColors(shader)
  addVillageDetails(shader)
}

function ModelLoading() {
  const { progress } = useProgress()
  return <div className="model-loading" role="status">Loading diorama · {Math.round(progress)}%</div>
}

const serviceLabelPoints = [
  [0.28, 0.26, 0.91],
  [0.70, 0.42, 1.04],
  [0.49, 0.54, 0.96],
  [0.73, 0.18, 1.08],
  [0.30, 0.65, 1.00],
]

const paperTextures = [
  [8, 13, 23, 34, 77],
  [10, 15, 41, 75, 103],
  [20, 35, 37, 47, 102],
  [22, 36, 39, 44, 78],
].map(group => group.map(texture => `${import.meta.env.BASE_URL}paper/${texture}.webp`))

function getFraming(section, { width, height }, mobile, narrow, overview) {
  const target = new Vector3(...section.target)
  const destination = new Vector3(...section.position)
  if (mobile) {
    const distance = overview ? Math.max(1.65, (0.87 * height) / width) : 1.22
    destination.sub(target).multiplyScalar(distance).add(target)
    if (overview) target.y -= 0.28
  }
  if (narrow && section.mobileAnchor) {
    const shift = new Vector3(...section.mobileAnchor).sub(new Vector3(...section.anchor))
    destination.add(shift)
    target.add(shift)
  }
  return { destination, target }
}

function getServiceAnchors(camera, target, active) {
  camera.updateMatrixWorld()
  const targetDepth = target.clone().project(camera).z
  // Unproject through the destination camera once so labels stay in world space during orbiting.
  return serviceLabelPoints.map((_, index) => {
    const [x, y, depth] = serviceLabelPoints[(index + active - 1) % serviceLabelPoints.length]
    const horizontal = active % 2 ? x : 1 - x
    return new Vector3(horizontal * 2 - 1, 1 - y * 2, targetDepth)
      .unproject(camera)
      .sub(camera.position).multiplyScalar(depth).add(camera.position)
  })
}

function applyLabelFade(element, index, travelProgress) {
  const progress = Math.min(1, Math.max(0, (travelProgress - LABEL_REVEAL - index * 0.03) / 0.4))
  element.style.opacity = progress
  element.style.visibility = progress === 0 ? 'hidden' : ''
}

function World({ active, visit, select, reducedMotion, mobile, modelUrl, onReady, menuButtons, handleMenuKeys }) {
  const { scene } = useGLTF(modelUrl)
  const { camera, controls, invalidate, size } = useThree()
  const narrow = mobile || size.width / size.height < 1.25
  const transition = useRef(null)
  const labelElements = useRef([])
  const labelProgress = useRef(1)
  const [serviceAnchors, setServiceAnchors] = useState(null)
  const category = sections[active]
  const framing = useMemo(() => getFraming(category, size, mobile, narrow, active === 0),
    [category, size, mobile, narrow, active])
  const model = useMemo(() => {
    const bounds = new Box3().setFromObject(scene)
    return {
      scale: 6 / bounds.getSize(new Vector3()).x,
      offset: bounds.getCenter(new Vector3()).negate(),
    }
  }, [scene])

  useLayoutEffect(() => {
    const materials = new Set()
    scene.traverse(object => {
      if (object.isMesh) materials.add(object.material)
    })
    for (const material of materials) {
      material.onBeforeCompile = material.name === 'FlatDeprecated' ? setVillageMaterial : setBrushColors
      material.needsUpdate = true
    }
  }, [scene])

  useEffect(() => { onReady(true) }, [onReady])

  useEffect(() => {
    if (active === 0) return
    for (const url of paperTextures[active - 1]) {
      const image = new Image()
      image.src = url
    }
  }, [active])

  useLayoutEffect(() => {
    if (!controls) return
    const { destination, target } = framing

    if (reducedMotion || visit === 0) {
      labelProgress.current = 1
      camera.position.copy(destination)
      controls.target.copy(target)
      controls.update()
      if (active > 0) setServiceAnchors({ visit, points: getServiceAnchors(camera, target, active) })
      invalidate()
      return
    }

    controls.enabled = false
    labelProgress.current = 0
    if (active > 0) {
      const destinationCamera = camera.clone()
      destinationCamera.position.copy(destination)
      destinationCamera.lookAt(target)
      setServiceAnchors({ visit, points: getServiceAnchors(destinationCamera, target, active) })
    }
    transition.current = {
      from: camera.position.clone(),
      fromTarget: controls.target.clone(),
      destination,
      target,
      started: null,
    }
    invalidate()

    return () => {
      transition.current = null
      controls.enabled = true
    }
  }, [framing, active, visit, camera, controls, invalidate, reducedMotion])

  useFrame(() => {
    const travel = transition.current
    if (travel) {
      const now = performance.now()
      travel.started ??= now
      const elapsed = Math.min((now - travel.started) / TRAVEL_DURATION, 1)
      const progress = easeTravel(elapsed)
      camera.position.lerpVectors(travel.from, travel.destination, progress)
      controls.target.lerpVectors(travel.fromTarget, travel.target, progress)
      controls.update()

      if (active > 0) {
        labelProgress.current = elapsed
        labelElements.current.forEach((element, index) => {
          if (element) applyLabelFade(element, index, elapsed)
        })
      }

      if (elapsed === 1) {
        transition.current = null
        controls.enabled = true
      } else {
        invalidate()
      }
    }

  }, -0.5)

  return (
    <>
      <group scale={model.scale}>
        <group position={model.offset}>
          <primitive object={scene} />
        </group>
      </group>
      {sections.slice(1).map((section, index) => {
        const stop = index + 1
        return (
          <Html key={section.id} position={narrow && section.mobileAnchor ? section.mobileAnchor : section.anchor}
            center distanceFactor={mobile ? 3.55 : 2.55} zIndexRange={[10, 2]} pointerEvents="none">
            <div className="scene-menu" hidden={active !== 0}
              onPointerDown={event => event.stopPropagation()}>
              <button type="button" className="scene-menu-title" ref={element => { menuButtons.current[stop] = element }}
                onClick={() => select(stop)}>
                {section.title}
              </button>
            </div>
          </Html>
        )
      })}
      {active > 0 && serviceAnchors?.visit === visit && category.items.map(([name], index) => (
        <Html key={name} position={serviceAnchors.points[index]} center zIndexRange={[10, 2]} pointerEvents="none">
          <div className="scene-menu scene-service-label" onPointerDown={event => event.stopPropagation()}
            ref={element => {
              labelElements.current[index] = element
              if (element) applyLabelFade(element, index, labelProgress.current)
            }}
            style={{
              '--paper-texture': `url("${paperTextures[active - 1][index]}")`,
              '--paper-tilt': ['-2deg', '1.5deg', '-1deg', '2deg', '-1.5deg'][index],
              '--paper-color': ['#fbf5e8', '#f9f2e2', '#faf4e6', '#f8f0de', '#faf3e4'][index],
            }}>
            <a className="scene-paper" href={`#${serviceItemPath(category, name)}`} onKeyDown={handleMenuKeys}>{name}</a>
          </div>
        </Html>
      ))}
    </>
  )
}

export default function Experience(props) {
  const [ready, setReady] = useState(false)
  const { active, select } = props
  const menuButtons = useRef([])
  const scene = useRef(null)
  const returnFocus = useRef(0)

  useEffect(() => {
    if (active > 0 && ready) {
      scene.current.querySelector('.scene-back')?.focus({ preventScroll: true })
    }
    if (active === 0 && returnFocus.current) {
      const frame = requestAnimationFrame(() => {
        menuButtons.current[returnFocus.current]?.focus({ preventScroll: true })
        returnFocus.current = 0
      })
      return () => cancelAnimationFrame(frame)
    }
  }, [active, ready])

  function goBack() {
    returnFocus.current = active
    select(0)
  }

  function handleMenuKeys(event) {
    if (event.key === 'Escape') {
      goBack()
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return

    event.preventDefault()
    const options = Array.from(scene.current.querySelectorAll('.scene-service-label a, .scene-back'))
    const focused = options.indexOf(event.target)
    const next = event.key === 'ArrowDown' ? focused + 1 : focused < 0 ? options.length - 1 : focused - 1
    options[(next + options.length) % options.length]?.focus()
  }

  return (
    <div className="scene-surface" ref={scene}>
      {ready && active > 0 && (
        <div className="scene-back-position scene-menu">
          <button className="scene-back scene-paper" type="button" onClick={goBack} onKeyDown={handleMenuKeys}>Back</button>
        </div>
      )}
      <Canvas flat camera={initialCamera} dpr={[1, 1.5]} frameloop="demand"
        gl={{ alpha: false, antialias: false }}
        fallback={<div className="model-loading">3D requires WebGL.</div>}>
        <color attach="background" args={['#000000']} />
        <OrbitControls makeDefault enablePan={false} enableZoom={false} enableDamping dampingFactor={0.16} rotateSpeed={0.44}
          minAzimuthAngle={-0.85} maxAzimuthAngle={0.85} minPolarAngle={0.66} maxPolarAngle={1.88} />
        <Suspense fallback={null}>
          <World {...props} onReady={setReady} menuButtons={menuButtons} handleMenuKeys={handleMenuKeys} />
        </Suspense>
        <NightBloom compact={props.mobile || props.compactModel} />
      </Canvas>
      {!ready && <ModelLoading />}
    </div>
  )
}



