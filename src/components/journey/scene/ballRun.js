/**
 * ballRun — the passing move the ball plays while the journey page scrolls,
 * and where the camera sits along the way.
 */

import * as THREE from 'three'
import { PITCH } from '../../../sketch/chalkTextures'

export const HALF_LENGTH = PITCH.length / 2
export const BALL_RADIUS = 0.9 // oversized so it reads from far away

/* kick-off → back pass → switch → wing → lofted cross → finish in the far goal */
export const BALL_PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, BALL_RADIUS, 0),
  new THREE.Vector3(-14, BALL_RADIUS, 8),
  new THREE.Vector3(-6, BALL_RADIUS, 24),
  new THREE.Vector3(14, BALL_RADIUS, 27),
  new THREE.Vector3(30, BALL_RADIUS, 22),
  new THREE.Vector3(38, 7, 8),
  new THREE.Vector3(44, BALL_RADIUS + 0.4, -2),
  new THREE.Vector3(HALF_LENGTH + 1.2, 1.3, 1.6),
], false, 'centripetal')

/* camera offset from the ball: wide & high at the start, low behind it at the end */
const OFFSET_START = new THREE.Vector3(-34, 42, 46)
const OFFSET_END = new THREE.Vector3(-18, 5, 7)

export const CAMERA_START = OFFSET_START.toArray()

export function cameraOffsetAt(t, target = new THREE.Vector3()) {
  return target.copy(OFFSET_START).lerp(OFFSET_END, THREE.MathUtils.smoothstep(t, 0, 1))
}
