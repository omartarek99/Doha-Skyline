import { useEffect, useMemo, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera, Vector3, MathUtils, DirectionalLight, HemisphereLight, Fog } from 'three'
import { arrivalProgress, arrivalSeconds } from '@/lib/tour'
import { arrivalTrack } from '@/lib/camera/arrival'
import { rail } from '@/lib/camera/rails'
import { byId } from '@/lib/data/load'
import { layout } from '@/lib/data/expand'
import { edge, profile, elevation } from '@/lib/procedural/shape'
import { smooth } from '@/lib/transitions/graph'
import { light, type Sky } from '@/lib/materials/atmosphere'
import { filmTime, read, set, useApp, type Trip } from '@/lib/store/app'
import { tiers } from '@/lib/quality/tiers'
const { lerp, clamp } = MathUtils
const vec = () => new Vector3()
const pose = () => ({ eye: vec(), aim: vec(), x: 0, y: 0, fov: 35 })
function controller() {
  return {
    now: pose(),
    from: pose(),
    to: pose(),
    way: vec(),
    door: vec(),
    trip: null as Trip | null,
    yaw: 0,
    pitch: 0,
    targetPitch: 0,
    targetZoom: 1,
    zoom: 1,
    cursor: 0,
    angle: 0,
    signature: 0,
    tod: 1,
    ready: false,
    spin: 0,
  }
}
export default function Director({ u, rotation }: { u: Sky; rotation: RefObject<number> }) {
  const v = useApp((s) => s.view),
    tier = useApp((s) => s.tier),
    reduce = useApp((s) => s.reduce)
  const b = byId(v.id),
    t = b?.towers[v.tower || 0]
  const track = useMemo(() => (b ? arrivalTrack(b, v.tower || 0) : null), [b, v.tower])
  const entrance = useMemo(() => (t ? edge(t, 0, 0) : [0, 0]), [t])
  const room = useMemo(
    () => (b && t && v.floor != null ? layout(b, t, v.floor).find((r) => r.id === v.room) : undefined),
    [v, b, t],
  )
  const s = useMemo(controller, [])
  const haze = useMemo(() => new Fog('#c49375', 820, 1790), [])
  const sun = useMemo(() => new DirectionalLight('#fff0dc', 2), [])
  const fill = useMemo(() => new HemisphereLight('#fff2df', '#baaaad', 1.3), [])
  const { gl, invalidate } = useThree()
  useEffect(() => {
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -45, right: 45, bottom: -45, top: 45, near: 0.5, far: 220 })
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias = 0.028
    sun.shadow.bias = -0.0001
    return () => {
      sun.shadow.dispose()
    }
  }, [sun])
  useEffect(() => {
    let fingers = 0,
      x = 0,
      y = 0,
      dist = 0
    const el = gl.domElement
    const down = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      fingers++
      el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (read().panel) return
      if (read().arrival !== null) return
      if (!fingers) {
        s.cursor = e.clientX / innerWidth - 0.5
        return
      }
      const dx = e.clientX - x,
        dy = e.clientY - y
      x = e.clientX
      y = e.clientY
      if (fingers !== 1 || (!read().view.id && read().progress < 0.8)) return
      s.yaw -= dx * 0.006
      s.targetPitch = clamp(s.targetPitch + dy * 0.004, -0.58, 0.74)
      invalidate()
    }
    const up = () => {
      fingers = Math.max(0, fingers - 1)
      dist = 0
    }
    const zoom = (e: WheelEvent) => {
      if (
        read().arrival === null &&
        read().view.id &&
        !read().panel &&
        (e.ctrlKey || e.shiftKey || read().view.floor != null)
      ) {
        s.targetZoom = clamp(s.targetZoom * Math.exp(e.deltaY * 0.001), 0.47, 1.62)
        invalidate()
      }
    }
    const pinch = (e: TouchEvent) => {
      if (e.touches.length !== 2) return
      const [a, b] = e.touches,
        d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
      if (dist) s.targetZoom = clamp((s.targetZoom * dist) / d, 0.5, 1.55)
      dist = d
      invalidate()
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', zoom)
    el.addEventListener('touchmove', pinch)
    const off = useApp.subscribe((state, prev) => {
      if (
        prev.arrival !== state.arrival ||
        prev.view !== state.view ||
        prev.shell !== state.shell ||
        prev.win !== state.win ||
        state.progress !== prev.progress
      ) {
        s.yaw = s.targetPitch = 0
        s.targetZoom = 1
      }
      invalidate()
    })
    return () => {
      off()
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', zoom)
      el.removeEventListener('touchmove', pinch)
    }
  }, [gl, invalidate, s])
  // Render in step with the display. Static opening artwork, background
  // tabs, dialogs and reduced-motion views do not spend a continuous GPU frame.
  useEffect(() => {
    let id = 0,
      last = 0
    const animate = (ms: number) => {
      const state = read()
      const visible =
        state.view.id ||
        (state.view.page === 'city' &&
          (state.progress >= 0.04 || (state.time !== null && state.time !== 1)))
      if (
        !document.hidden &&
        !state.panel &&
        !state.reduce &&
        visible &&
        (state.arrival === null || ms - state.arrival < arrivalSeconds * 1000 + 350) &&
        !state.playing &&
        !state.trip
      ) {
        const delay = 1000 / tiers[tier].fps
        if (ms - last >= delay - 1.4) {
          invalidate()
          last = ms - Math.max(0, (ms - last - delay) % delay)
        }
      }
      id = requestAnimationFrame(animate)
    }
    id = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(id)
  }, [tier, invalidate])
  useFrame(({ camera, clock, size }, dt) => {
    const cam = camera as PerspectiveCamera,
      a = read(),
      trip = a.trip,
      p = a.progress
    const small = size.width <= 930 && size.height > size.width
    const dir = a.lang === 'ar' ? -1 : 1
    const goal = a.time ?? filmTime(p)
    const damping = reduce || !s.ready ? 1 : 1 - Math.exp(-6 * Math.min(dt, 0.1))
    s.tod = lerp(s.tod, goal, damping)
    if (Math.abs(s.tod - goal) > 0.002) invalidate()
    const elapsed = reduce ? 0 : clock.elapsedTime
    light(u, s.tod, elapsed)
    haze.color.copySRGBToLinear(u.uHorizon.value)
    sun.intensity = 0.5 + u.uLight.value * 2.05
    sun.castShadow = tier === 'high' && !!b && v.floor != null
    if (b && t && v.floor != null) {
      sun.target.position.set(
        b.mapPosition[0] + t.offset[0],
        Math.max(0, elevation(t, v.floor)),
        b.mapPosition[2] + t.offset[2],
      )
      sun.position.copy(sun.target.position)
      sun.position.x -= 40
      sun.position.y += 71
      sun.position.z += 44
    } else {
      sun.position.set(-280, 510, 260)
      sun.target.position.set(0, 0, 0)
    }
    fill.intensity = (v.floor != null ? 1.62 : 0.37) + u.uLight.value
    const { now, to, from } = s
    if (s.trip !== trip) {
      s.trip = trip
      from.eye.copy(now.eye)
      from.aim.copy(now.aim)
      from.x = now.x
      from.y = now.y
      from.fov = now.fov
    }
    const pt = trip ? clamp((performance.now() - trip.start) / (trip.seconds * 1000), 0, 1) : 1
    const q = smooth(pt)
    const sig = a.shell === 'signature'
    s.signature = lerp(s.signature, sig ? 1 : 0, reduce ? 1 : damping * 0.63)
    if (sig) s.spin = reduce ? 0.8 : s.spin + Math.min(dt, 0.08) * 0.18
    else if (s.signature < 0.005) s.spin = 0
    s.pitch = lerp(s.pitch, s.targetPitch, damping)
    s.zoom = lerp(s.zoom, s.targetZoom, damping)
    s.angle = lerp(s.angle, s.yaw + (reduce ? 0 : s.cursor * 0.048 * dir), damping)
    to.x = to.y = 0
    if (!b || !t) {
      rail(p, to.eye, to.aim)
      if (p >= 0.8 && s.angle) {
        s.way.subVectors(to.eye, to.aim)
        const r = Math.hypot(s.way.x, s.way.z),
          rot = Math.atan2(s.way.x, s.way.z) + s.angle
        to.eye.set(to.aim.x + Math.sin(rot) * r, to.eye.y + s.pitch * 200, to.aim.z + Math.cos(rot) * r)
      }
      to.x = small ? 0 : -(0.085 + smooth((p - 0.68) / 0.12) * 0.112) * dir
      to.y = small ? -0.09 : 0.026
      to.fov = small ? 58 : 41 + 10 * smooth((p - 0.51) / 0.047) * (1 - smooth((p - 0.61) / 0.063))
    } else {
      const site =
        v.floor == null && (a.shell === 'exterior' || a.shell === 'signature') && b.towers.length > 1
      const cx = b.mapPosition[0] + (site ? t.offset[0] * s.signature : t.offset[0]),
        cz = b.mapPosition[2] + (site ? t.offset[2] * s.signature : t.offset[2]),
        h = site ? b.facts.heightM : t.params.height
      if (v.floor == null) {
        const spread = a.shell === 'explode' ? 1.48 : 1
        const y = h * lerp(0.47 * spread, b.hero.focus, s.signature)
        const orbit = b.hero.angle + s.angle + s.signature * b.hero.sweep * Math.sin(s.spin)
        const katara = t.model === 'katara'
        const aspect = size.width / size.height
        const center = katara ? 0.66 : t.model === 'palm' ? 0.64 : 0.607
        const minDistance = small
          ? katara
            ? Math.max(3.48, 2.04 / aspect)
            : 3.34
          : katara
            ? Math.max(2.38, 3.58 / aspect)
            : t.model === 'palm'
              ? Math.max(2.16, 1.99 / aspect)
              : t.model
                ? 2.12
                : 2.32
        const radius = h * lerp(minDistance, katara ? 1.41 : 0.98, s.signature) * s.zoom * spread
        to.eye.set(
          cx + Math.sin(orbit) * radius,
          Math.max(
            8,
            y + h * ((t.model ? -0.34 : 0.02) + s.pitch + (t.model ? 0.48 : 0.14) * s.signature),
          ),
          cz + Math.cos(orbit) * radius,
        )
        to.aim.set(cx, y, cz)
        to.fov = small ? 38 : 34
        to.x = small ? 0 : (0.5 - center) * dir
        to.y = small ? (katara ? 0.176 : 0.16) : 0
      } else {
        const y = Math.max(0.85, elevation(t, v.floor)),
          shape = profile(t, y / h)
        if (room) {
          const turn = rotation.current
          const look = room.angle + turn + s.angle,
            eye = a.win ? room.window : room.door
          const offset = a.win ? -0.65 : Math.min(1.05, room.depth * 0.12)
          const x = eye[0] + Math.sin(room.angle) * offset,
            z = eye[1] + Math.cos(room.angle) * offset
          to.eye.set(
            cx + x * Math.cos(turn) + z * Math.sin(turn),
            y + 1.72,
            cz + z * Math.cos(turn) - x * Math.sin(turn),
          )
          to.aim.set(
            to.eye.x + Math.sin(look) * 8,
            to.eye.y - 1.15 - 6 * s.pitch + (a.win ? 0.82 : 0),
            to.eye.z + Math.cos(look) * 8,
          )
          to.fov = (small ? 73 : 62) * clamp(s.zoom, 0.76, 1.27)
          to.x = small || a.win ? 0 : -0.1 * dir
          to.y = small ? 0.09 : 0
          const dx = room.door[0] - 0.72 * Math.sin(room.angle)
          const dz = room.door[1] - 0.72 * Math.cos(room.angle)
          s.door.set(
            cx + dx * Math.cos(turn) + dz * Math.sin(turn),
            y + 1.72,
            cz + dz * Math.cos(turn) - dx * Math.sin(turn),
          )
        } else {
          const r = Math.max(shape.w, shape.d) * (small ? 6.1 : 3.24) * s.zoom
          const angle = 0.31 + s.angle,
            polar = clamp(0.87 + s.pitch, 0.38, 1.26)
          to.aim.set(cx + shape.offset, y + 0.4, cz)
          to.eye.set(
            to.aim.x + r * Math.sin(angle) * Math.cos(polar),
            y + r * Math.sin(polar),
            cz + r * Math.cos(angle) * Math.cos(polar),
          )
          to.fov = 45
          to.x = small ? 0 : -0.115 * dir
          to.y = small ? 0.117 : 0
        }
      }
    }
    const blending = trip && s.ready
    const k = blending ? q : !s.ready || reduce || (!t && !a.trip) ? 1 : Math.min(1, damping * 1.6)
    if (!blending) {
      from.eye.copy(now.eye)
      from.aim.copy(now.aim)
      from.x = now.x
      from.y = now.y
      from.fov = now.fov
    }
    now.eye.lerpVectors(from.eye, to.eye, k)
    now.aim.lerpVectors(from.aim, to.aim, k)
    now.x = lerp(from.x, to.x, k)
    now.y = lerp(from.y, to.y, k)
    now.fov = lerp(from.fov, to.fov, k)
    if (blending) {
      const arch = Math.sin(q * Math.PI),
        m = trip.move
      if (m === 'building.portal') {
        now.eye.y += 530 * arch
        now.aim.y += 550 * arch
      }
      if (m === 'city.flyTo' || m === 'exit.toCity') {
        now.eye.y += 185 * arch
        now.fov -= 6 * arch
      }
      if ((m === 'room.walk' || m === 'room.next') && room) {
        // Descend to the threshold, then move through the doorway at eye level.
        now.eye.lerpVectors(from.eye, s.door, 1 - (1 - q) ** 3).lerp(to.eye, smooth((q - 0.5) / 0.5))
        now.aim.lerpVectors(from.aim, to.aim, 1 - (1 - q) ** 2)
      }
      if (m === 'building.enter' && b && t) {
        const forward = trip.to.floor === 0
        const p = forward ? pt : 1 - pt
        const exterior = forward ? from : to,
          inside = forward ? to : from
        const [x, z] = entrance
        const cx = b.mapPosition[0] + t.offset[0] + x,
          cz = b.mapPosition[2] + t.offset[2]
        s.way.set(cx, 2.72, cz + z + 8 - 17 * smooth((p - 0.28) / 0.42))
        s.door.set(cx, 2.6, cz + z * 0.2)
        const step = smooth(p / 0.43),
          exit = smooth((p - 0.64) / 0.36)
        now.eye.lerpVectors(exterior.eye, s.way, step).lerp(inside.eye, exit)
        now.aim.lerpVectors(exterior.aim, s.door, step).lerp(inside.aim, exit)
        now.fov = lerp(lerp(exterior.fov, 68, step), inside.fov, exit)
      }
      if (m === 'reduced.crossfade') {
        const side = pt < 0.5 ? from : to
        now.eye.copy(side.eye)
        now.aim.copy(side.aim)
        now.x = side.x
        now.y = side.y
        now.fov = side.fov
      }
      if (pt < 1) invalidate()
    }
    if (track && a.arrival !== null)
      track.apply(now, a.arrival, arrivalProgress(a.arrival, reduce), small)
    cam.position.copy(now.eye)
    cam.lookAt(now.aim)
    cam.near = a.arrival !== null ? 0.075 : v.floor != null ? 0.12 : 1.6
    cam.fov = now.fov
    cam.setViewOffset(
      size.width,
      size.height,
      now.x * size.width,
      now.y * size.height,
      size.width,
      size.height,
    )
    cam.updateMatrixWorld()
    if (!s.ready) {
      s.ready = true
      set({ ready: 'webgl' })
    }
  }, -4)
  return (
    <>
      <primitive object={haze} attach="fog" />
      <primitive object={sun} />
      <primitive object={sun.target} />
      <primitive object={fill} />
    </>
  )
}
