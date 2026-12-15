import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { HalfFloatType, Quaternion, UnsignedByteType, Vector2, Vector3, WebGLRenderTarget } from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'

class QuarterResolutionBloom extends UnrealBloomPass {
  setSize(width, height) {
    // UnrealBloomPass halves these dimensions again for its bright pass.
    super.setSize(Math.max(2, width / 2), Math.max(2, height / 2))
  }
}

export default function NightBloom({ compact }) {
  const { gl, scene, camera, size, viewport, invalidate } = useThree()
  const composerRef = useRef(null)
  const motion = useRef(null)

  useLayoutEffect(() => {
    const supportsBloom = gl.extensions.has('EXT_color_buffer_float')
    const target = new WebGLRenderTarget(1, 1, {
      type: supportsBloom ? HalfFloatType : UnsignedByteType,
    })
    const composer = new EffectComposer(gl, target)
    const output = new OutputPass()
    const bloom = supportsBloom ? new QuarterResolutionBloom(new Vector2(1, 1), 0.14, 0.14, 0.44) : null
    composer.setPixelRatio(1)
    composer.addPass(new RenderPass(scene, camera))
    if (bloom) composer.addPass(bloom)
    composer.addPass(output)
    composerRef.current = composer
    const cameraMotion = {
      position: new Vector3().copy(camera.position),
      rotation: new Quaternion().copy(camera.quaternion),
      settleTimer: null,
      moving: false,
      width: 0,
      height: 0,
    }
    motion.current = cameraMotion

    return () => {
      clearTimeout(cameraMotion.settleTimer)
      motion.current = null
      composerRef.current = null
      bloom?.dispose()
      output.dispose()
      composer.dispose()
    }
  }, [gl, scene, camera])

  const restingDpr = Math.min(1, (compact ? 1 : viewport.dpr) * 0.8)

  useLayoutEffect(() => {
    invalidate()
  }, [size.width, size.height, restingDpr, gl, scene, camera, invalidate])

  useFrame(() => {
    const composer = composerRef.current
    const cameraMotion = motion.current
    if (!composer || !cameraMotion) {
      gl.render(scene, camera)
      return
    }

    const moved = cameraMotion.position.distanceToSquared(camera.position) > 1e-8
      || 1 - Math.abs(cameraMotion.rotation.dot(camera.quaternion)) > 1e-8
    if (moved) {
      cameraMotion.position.copy(camera.position)
      cameraMotion.rotation.copy(camera.quaternion)
      cameraMotion.moving = true
      clearTimeout(cameraMotion.settleTimer)
      cameraMotion.settleTimer = setTimeout(() => {
        cameraMotion.moving = false
        invalidate()
      }, 120)
    }

    const dpr = restingDpr * (cameraMotion.moving ? 0.75 : 1)
    const width = Math.max(1, Math.round(size.width * dpr))
    const height = Math.max(1, Math.round(size.height * dpr))
    if (width !== cameraMotion.width || height !== cameraMotion.height) {
      composer.setSize(width, height)
      cameraMotion.width = width
      cameraMotion.height = height
    }
    composer.render()
  }, 1)

  return null
}
