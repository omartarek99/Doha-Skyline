import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { read } from '@/lib/store/app'

const launches = [
  [-190, 329, -365, 0.3, 66],
  [55, 367, -430, 3.5, 73],
  [289, 299, -320, 1.8, 59],
  [390, 357, -410, 5.2, 72],
  [210, 399, -490, 6.9, 65],
] as const

export default function Celebration() {
  const visible = useRef<T.Points>(null!)
  const uniforms = useMemo(() => ({ time: { value: 0 }, scale: { value: 1 }, glow: { value: 0 } }), [])
  const [centres, directions, cues] = useMemo(() => {
    const centres: number[] = []
    const directions: number[] = []
    const cues: number[] = []
    const spokes = 60
    for (const [i, [x, y, z, start, radius]] of launches.entries())
      for (let spoke = 0; spoke < spokes; spoke++) {
        const angle = spoke * 2.399963
        const latitude = 1 - (2 * (spoke + 0.5)) / spokes
        const r = Math.sqrt(1 - latitude * latitude)
        const speed = 0.8 + 0.2 * Math.cos(spoke * 27.21)
        for (let tail = 0; tail < 5; tail++) {
          centres.push(x, y, z)
          directions.push(Math.sin(angle) * r * speed, latitude * speed, Math.cos(angle) * r * speed)
          cues.push(start, radius, tail, i)
        }
      }
    return [new Float32Array(centres), new Float32Array(directions), new Float32Array(cues)]
  }, [])
  useFrame(({ clock, gl }) => {
    const a = read()
    visible.current.visible =
      a.view.page === 'city' &&
      a.progress >= 0.78 &&
      !a.reduce &&
      !a.tribute &&
      (a.time === null || a.time >= 2)
    if (!visible.current.visible) return
    uniforms.time.value = clock.elapsedTime
    uniforms.scale.value = gl.getPixelRatio()
    uniforms.glow.value = Math.min(1, (a.progress - 0.78) / 0.035)
  })
  return (
    <points ref={visible} frustumCulled={false} visible={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[centres, 3]} />
        <bufferAttribute attach="attributes-direction" args={[directions, 3]} />
        <bufferAttribute attach="attributes-cue" args={[cues, 4]} />
      </bufferGeometry>
      <shaderMaterial
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
        vertexShader={`
          attribute vec3 direction;
          attribute vec4 cue;
          uniform float time,scale,glow;
          varying float opacity;
          varying vec3 tint;
          void main(){
            float age=mod(time+8.6-cue.x,8.6)-cue.z*.082;
            float life=clamp(age/2.75,0.,1.);
            float reach=cue.y*(1.-pow(1.-life,2.6));
            vec3 point=position+direction*reach;
            point.y-=13.*life*life;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
            gl_PointSize=max(1.,(5.1-cue.z*.62)*scale);
            float dissolve=(1.-smoothstep(.46,1.,life));
            opacity=glow*smoothstep(.0,.132,age)*dissolve*(1.-cue.z*.136)*(.77+.23*sin(age*8.+direction.y*31.));
            tint=mix(vec3(1.,.22,.43),vec3(1.,.84,.65),step(.5,mod(cue.w,2.)));
          }`}
        fragmentShader={`
          varying float opacity;
          varying vec3 tint;
          void main(){
            float d=length(gl_PointCoord-.5)*2.;
            float a=(.36*exp(-d*d*4.5)+.64*exp(-d*d*16.))*(1.-smoothstep(.76,1.,d));
            gl_FragColor=vec4(tint,a*opacity);
          }`}
      />
    </points>
  )
}
