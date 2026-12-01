/**
 * SketchEffect
 * ------------
 * Drop inside any R3F <Canvas> to draw the scene as a hand-drawn chalk
 * sketch (see sketchShader.js). It renders the scene into an offscreen
 * target with a depth texture, then draws one full-screen pass on top.
 *
 *   <SketchEffect />                       dark chalkboard background
 *   <SketchEffect transparent />           keep the page behind the canvas
 *   <SketchEffect enabled={false} />       render normally (e.g. inside the paper-craft museum)
 *   <SketchEffect tint={0.4} hatch={0.2} detail={0.5} lineWidth={1.5} />
 *     tint: original colour showing through · hatch: chalk shading strength
 *     detail: outlines from texture/colour changes (lower it where 3D text must stay readable)
 *
 * It takes over R3F's render loop (useFrame priority 1), so add it once per canvas.
 */

import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { sketchVertex, sketchFragment } from './sketchShader'

const BOARD = '#15090d'
const CHALK = '#f4efe6'

export default function SketchEffect({ enabled = true, transparent = false, tint = 0.35, hatch = 0.22, detail = 0.6, lineWidth = 1.25 }) {
  const { gl, size } = useThree()

  const target = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })
    rt.depthTexture = new THREE.DepthTexture(1, 1)
    rt.depthTexture.type = THREE.UnsignedIntType
    return rt
  }, [])

  const material = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: sketchVertex,
    fragmentShader: sketchFragment,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      tColor: { value: target.texture },
      tDepth: { value: target.depthTexture },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 0 },
      uNear: { value: 0.1 },
      uFar: { value: 1000 },
      uTransparent: { value: 0 },
      uTint: { value: 0.3 },
      uLineWidth: { value: 1.25 },
      uHatch: { value: 0.22 },
      uDetail: { value: 0.6 },
      uBoard: { value: new THREE.Color(BOARD) },
      uChalk: { value: new THREE.Color(CHALK) },
    },
  }), [target])

  const quad = useMemo(() => new FullScreenQuad(material), [material])

  // props → uniforms
  useEffect(() => {
    material.uniforms.uTransparent.value = transparent ? 1 : 0
    material.uniforms.uTint.value = tint
    material.uniforms.uLineWidth.value = lineWidth
    material.uniforms.uHatch.value = hatch
    material.uniforms.uDetail.value = detail
  }, [material, transparent, tint, hatch, detail, lineWidth])

  // keep the offscreen target the same size as the canvas
  useEffect(() => {
    const dpr = gl.getPixelRatio()
    const w = Math.max(1, Math.floor(size.width * dpr))
    const h = Math.max(1, Math.floor(size.height * dpr))
    target.setSize(w, h)
    material.uniforms.uResolution.value.set(w, h)
  }, [gl, size, target, material])

  useEffect(() => () => {
    quad.dispose()
    material.dispose()
    target.depthTexture?.dispose()
    target.dispose()
  }, [quad, material, target])

  useFrame(({ scene, camera, clock }) => {
    const u = material.uniforms
    u.uTime.value = clock.elapsedTime
    u.uNear.value = camera.near
    u.uFar.value = camera.far

    if (!enabled) {
      gl.setRenderTarget(null)
      gl.render(scene, camera)
      return
    }

    gl.setRenderTarget(target)
    gl.clear()
    gl.render(scene, camera)

    gl.setRenderTarget(null)
    gl.clear()
    quad.render(gl)
  }, 1)

  return null
}
