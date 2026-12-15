import { useEffect, useMemo } from 'react'
import * as T from 'three'
import { common, type Sky } from '@/lib/materials/atmosphere'
import { Batch, colored, disposeTree } from '@/lib/materials/library'
import { roadPosition, type Route } from '@/lib/procedural/roads'

export default function CornicheFlags({ road, u }: { road: Route; u: Sky }) {
  const row = useMemo(() => {
    const row = new T.Group()
    const poles = new Batch()
    const flags = new T.InstancedMesh(
      new T.PlaneGeometry(6.35, 2.49, 14, 6).translate(3.175, 0, 0),
      new T.ShaderMaterial({
        uniforms: u,
        side: T.DoubleSide,
        vertexShader: `
          uniform float uClock;
          varying vec3 vP;
          varying vec2 fabric;
          varying float fold;
          void main() {
            fabric=uv;
            vec3 p=position;
            float angle=uv.x*8.+uClock*2.9+instanceMatrix[3].x*.017;
            p.z+=sin(angle)*uv.x*.5;
            p.y+=cos(angle*.7)*uv.x*.18-.24*uv.x*uv.x;
            fold=cos(angle)*uv.x;
            vec4 world=modelMatrix*instanceMatrix*vec4(p,1.);
            vP=world.xyz;
            gl_Position=projectionMatrix*viewMatrix*world;
          }`,
        fragmentShader: `${common}
          varying vec2 fabric;
          varying float fold;
          void main() {
            float tooth=1.-abs(fract(fabric.y*9.)-.5)*2.;
            float serration=.29+.11*tooth;
            float edge=max(.003,fwidth(fabric.x)*.75);
            float white=1.-smoothstep(serration-edge,serration+edge,fabric.x);
            vec3 c=mix(vec3(.54,.085,.22),vec3(.99,.965,.902),white);
            c*=(.92+.12*fold)*(.58+.42*uLight);
            c+=uGlow*vec3(.065,.034,.04);
            gl_FragColor=vec4(air(c),1.);
          }`,
      }),
      36,
    )
    const point = { x: 0, z: 0, tx: 1, tz: 0 }
    const pose = new T.Object3D()
    let count = 0
    for (let i = 0; i < 36; i++) {
      roadPosition(road, road.length * 0.32 + i * 56, 16.9, point)
      if (point.x < -1170 || point.x > 1340) continue
      poles.cylinder([point.x, 4.8, point.z], 0.071, 8.8, '#c8b89c', 6)
      pose.position.set(point.x, 7.75, point.z)
      pose.rotation.y = -Math.atan2(point.tz, point.tx) + 0.24
      pose.updateMatrix()
      flags.setMatrixAt(count++, pose.matrix)
    }
    flags.count = count
    row.add(new T.Mesh(poles.join(), colored()), flags)
    return row
  }, [road, u])
  useEffect(() => () => disposeTree(row), [row])
  return <primitive object={row} />
}
