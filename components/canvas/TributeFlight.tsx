import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import {
  tributeDuration,
  tributeGroupSize,
  tributePhase,
  type TributeMessage,
} from '@/lib/tributes/types'
import { read, useApp } from '@/lib/store/app'

function drawBanner(tribute: TributeMessage) {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 416
  const g = canvas.getContext('2d')!
  const cloth = g.createLinearGradient(0, 0, 1536, 416)
  cloth.addColorStop(0, '#5e1530')
  cloth.addColorStop(0.55, '#8a204d')
  cloth.addColorStop(1, '#631431')
  g.fillStyle = cloth
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.strokeStyle = '#e6c393'
  g.lineWidth = 3
  g.strokeRect(17, 17, 1502, 382)
  g.strokeStyle = '#d7a573'
  g.beginPath()
  g.moveTo(184, 49)
  g.lineTo(184, 367)
  g.stroke()
  // Nine white points at the hoist of the Qatar flag.
  const flagX = 43,
    flagY = 171,
    flagWidth = 105,
    flagHeight = 41
  g.fillStyle = '#8a1538'
  g.fillRect(flagX, flagY, flagWidth, flagHeight)
  g.fillStyle = '#fffaf2'
  g.beginPath()
  g.moveTo(flagX, flagY)
  g.lineTo(flagX + 31, flagY)
  for (let point = 0; point < 9; point++) {
    g.lineTo(flagX + 43, flagY + (flagHeight * (point + 0.5)) / 9)
    g.lineTo(flagX + 31, flagY + (flagHeight * (point + 1)) / 9)
  }
  g.lineTo(flagX, flagY + flagHeight)
  g.fill()
  function line(value: string, y: number, preferredSize: number, weight: number, color: string) {
    g.direction = /^[^\p{L}]*[\u0600-\u08ff]/u.test(value) ? 'rtl' : 'ltr'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = weight + ' ' + preferredSize + 'px Tahoma, Arial, sans-serif'
    const fit = Math.min(preferredSize, Math.floor((1250 * preferredSize) / g.measureText(value).width))
    g.font = weight + ' ' + fit + 'px Tahoma, Arial, sans-serif'
    g.fillStyle = color
    g.fillText(value, 850, y)
  }
  const words = tribute.message.split(/\s+/)
  g.font = '700 98px Tahoma, Arial, sans-serif'
  if (words.length > 1 && g.measureText(tribute.message).width > 1270) {
    let split = 1
    let balance = Infinity
    for (let i = 1; i < words.length; i++) {
      const difference = Math.abs(
        g.measureText(words.slice(0, i).join(' ')).width - g.measureText(words.slice(i).join(' ')).width,
      )
      if (difference < balance) {
        split = i
        balance = difference
      }
    }
    line(words.slice(0, split).join(' '), 106, 100, 700, '#ffffff')
    line(words.slice(split).join(' '), 202, 100, 700, '#ffffff')
  } else {
    line(tribute.message, 158, 140, 700, '#ffffff')
  }
  g.fillStyle = '#d8b280'
  g.fillRect(804, 237, 92, 2)
  line(tribute.name, 310, 75, 700, '#fff1d5')
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

const pearl = '#f5ebde'
const maroon = '#8a1538'
function Aircraft() {
  const wing = useMemo(() => {
    const shape = new T.Shape()
    shape.moveTo(0.72, -0.28)
    shape.lineTo(-0.3, -2.13)
    shape.lineTo(-0.74, -2.15)
    shape.lineTo(-0.59, -0.28)
    shape.lineTo(-0.59, 0.28)
    shape.lineTo(-0.74, 2.15)
    shape.lineTo(-0.3, 2.13)
    shape.lineTo(0.72, 0.28)
    shape.closePath()
    return shape
  }, [])
  return (
    <group position={[6.54, 0.02, 0.09]}>
      <mesh scale={[1.78, 0.28, 0.31]}>
        <sphereGeometry args={[1, 26, 12]} />
        <meshStandardMaterial color={pearl} roughness={0.35} />
      </mesh>
      <mesh position={[1.14, 0.105, 0]} scale={[0.47, 0.147, 0.211]}>
        <sphereGeometry args={[1, 15, 10]} />
        <meshStandardMaterial color="#243046" metalness={0.18} roughness={0.18} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
        <extrudeGeometry args={[wing, { depth: 0.048, bevelEnabled: false }]} />
        <meshStandardMaterial color={pearl} roughness={0.4} />
      </mesh>
      <mesh position={[-1.22, 0.36, 0]} rotation={[0, 0, 0.61]}>
        <boxGeometry args={[0.29, 0.93, 0.083]} />
        <meshStandardMaterial color={maroon} roughness={0.4} />
      </mesh>
      <mesh position={[-1.18, 0.06, 0]} rotation={[0, 0.28, 0]}>
        <boxGeometry args={[0.37, 0.06, 1.39]} />
        <meshStandardMaterial color={pearl} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0.2, -0.21, side * 0.95]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.137, 0.38, 5, 12]} />
          <meshStandardMaterial color={maroon} roughness={0.34} />
        </mesh>
      ))}
    </group>
  )
}

const formation = [
  { x: 0, y: 0.34, scale: 17 },
  { x: -0.23, y: 0.25, scale: 30 },
  { x: 0.25, y: 0.25, scale: 30 },
  { x: -0.32, y: 0.17, scale: 43 },
  { x: 0.02, y: 0.17, scale: 43 },
  { x: 0.36, y: 0.17, scale: 43 },
]

function Flight({
  tribute,
  start,
  slot,
  laneIndex,
}: {
  tribute: TributeMessage
  start: number
  slot: number
  laneIndex: number
}) {
  const rig = useRef<T.Group>(null!)
  const cloud = useMemo(() => drawBanner(tribute), [tribute])
  const material = useRef<T.ShaderMaterial>(null!)
  const uniforms = useMemo(
    () => ({
      cloth: { value: cloud },
      clock: { value: 0 },
    }),
    [cloud],
  )
  const position = useMemo(() => new T.Vector3(), [])
  useEffect(() => () => cloud.dispose(), [cloud])
  useFrame(({ camera, size }) => {
    const { reduce } = read()
    const phase = reduce ? 0.52 : tributePhase(start, slot * 135)
    const lane = formation[laneIndex]
    const cityCamera = camera as T.PerspectiveCamera
    const depth = 650
    const height = 2 * depth * Math.tan(T.MathUtils.degToRad(cityCamera.fov / 2))
    const width = (height * size.width) / size.height
    const enter = T.MathUtils.smoothstep(phase, 0, 0.35)
    const leave = T.MathUtils.smoothstep(phase, 0.68, 1)
    const x = -0.99 + 0.89 * enter + 0.13 * phase + 0.97 * leave
    const horizontal = x + lane.x
    const view = cityCamera.view
    const offsetX = view?.enabled ? (view.offsetX + view.width / 2) / view.fullWidth - 0.5 : 0
    const offsetY = view?.enabled ? 0.5 - (view.offsetY + view.height / 2) / view.fullHeight : 0
    position.set(
      width * (horizontal + offsetX),
      height * (lane.y + offsetY + 0.015 * Math.sin(phase * Math.PI)),
      -depth,
    )
    rig.current.visible = horizontal > -0.99 && horizontal < 0.99
    rig.current.position.copy(camera.localToWorld(position))
    rig.current.quaternion.copy(camera.quaternion)
    rig.current.rotateX(0.09)
    rig.current.rotateY(-0.08)
    rig.current.rotateZ(-0.015 + Math.sin(phase * 6.28) * 0.046)
    rig.current.scale.setScalar(Math.min(width / lane.scale, height / (lane.scale * 0.8)) * 0.5)
    material.current.uniforms.clock.value = reduce ? 0 : phase * 13
  }, -1)
  return (
    <group ref={rig}>
      <mesh position={[-1.42, 0, 0]}>
        <planeGeometry args={[9.6, 2.6, 36, 8]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          side={T.DoubleSide}
          vertexShader={`
            uniform float clock;
            varying vec2 coords;
            varying float folds;
            void main(){
              coords=uv;
              vec3 p=position;
              float free=pow(1.-uv.x,1.2);
              float ripple=uv.x*13.+clock*3.5;
              p.z+=free*sin(ripple)*.38;
              p.y+=free*sin(ripple+.6)*.18;
              folds=cos(ripple)*free;
              gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
            }`}
          fragmentShader={`
            uniform sampler2D cloth;
            varying vec2 coords;
            varying float folds;
            void main(){
              vec3 pigment=texture2D(cloth,coords).rgb;
              float edge=1.-smoothstep(.0,.023,min(coords.y,1.-coords.y));
              gl_FragColor=vec4(pigment*(.98+folds*.14-edge*.15),1.);
              #include <colorspace_fragment>
            }`}
        />
      </mesh>
      <mesh position={[4.08, 0.41, 0]} rotation={[0, 0, -0.55]}>
        <boxGeometry args={[1.7, 0.014, 0.014]} />
        <meshBasicMaterial color="#ddc5a7" />
      </mesh>
      <mesh position={[4.08, -0.41, 0]} rotation={[0, 0, 0.55]}>
        <boxGeometry args={[1.7, 0.014, 0.014]} />
        <meshBasicMaterial color="#ddc5a7" />
      </mesh>
      <Aircraft />
    </group>
  )
}

export default function TributeFlight() {
  const tribute = useApp((s) => s.tribute)
  const reduce = useApp((s) => s.reduce)
  const [cycle, setCycle] = useState(0)
  useEffect(() => {
    setCycle(0)
    if (!tribute?.show || tribute.messages.length <= tributeGroupSize) return
    const timer = setInterval(
      () => setCycle((current) => current + 1),
      reduce ? 8000 : tributeDuration + 1500,
    )
    return () => clearInterval(timer)
  }, [tribute, reduce])
  const lanes = useMemo(() => {
    if (!tribute?.start) return [0, 1, 2, 3, 4, 5]
    const others = [1, 2, 3, 4, 5]
    for (let i = others.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[others[i], others[j]] = [others[j], others[i]]
    }
    return [0, ...others]
  }, [tribute?.start])
  const batch = tribute?.show ? cycle % Math.ceil(tribute.messages.length / tributeGroupSize) : 0
  const start = tribute ? tribute.start + cycle * (reduce ? 8000 : tributeDuration + 1500) : 0
  const visible = tribute?.show
    ? tribute.messages.slice(batch * tributeGroupSize, (batch + 1) * tributeGroupSize)
    : tribute?.messages
  return visible?.map((message, slot) => (
    <Flight
      key={message.id + ':' + start}
      tribute={message}
      start={start}
      slot={slot}
      laneIndex={lanes[slot]}
    />
  ))
}
