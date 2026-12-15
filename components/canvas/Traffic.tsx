import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { Assembly, finish as f, tau, type V } from '@/lib/procedural/architecture/assembly'
import { fleet, roadPosition, type Route } from '@/lib/procedural/roads'
import { common, type Sky } from '@/lib/materials/atmosphere'
import { disposeTree } from '@/lib/materials/library'
import { motorcar } from '@/lib/procedural/motorcar'
import { geometry } from '@/lib/streaming/manager'
import type { Tier } from '@/lib/quality/tiers'

// Local +X points down the lane. A tapered glasshouse, body, tyres, lamps
// and skid shadow are submitted as a single instanced mesh.
function saloon() {
  const g = new Assembly(1)
  g.box([0, 0.608, 0], [4.68, 0.784, 1.87], f.steel)
  g.box([-0.26, 1.524, 0], [1.92, 0.1, 1.48], f.steel)
  for (const s of [-1, 1]) {
    g.quad(
      [-1.97, 1, 0.87 * s],
      [1.48, 1, 0.87 * s],
      [0.72, 1.526, 0.74 * s],
      [-1.23, 1.526, 0.74 * s],
      f.smoked,
    )
    g.quad(
      [-0.41, 1, 0.88 * s],
      [-0.27, 1, 0.88 * s],
      [-0.28, 1.526, 0.76 * s],
      [-0.4, 1.526, 0.76 * s],
      f.black,
    )
    const a = s > 0 ? 1.49 : -1.98,
      b = s > 0 ? 0.73 : -1.24
    g.quad([a, 1, -0.87], [a, 1, 0.87], [b, 1.53, 0.74], [b, 1.53, -0.74], f.smoked)
    for (const x of [-1.52, 1.52]) {
      const tyre = (u: number, r: number): V => [x + Math.cos(u) * r, 0.37 + Math.sin(u) * r, s * 0.956]
      for (let k = 0; k < 8; k++)
        g.tri(tyre(0, 0), tyre((k * tau) / 8, 0.37), tyre(((k + 1) * tau) / 8, 0.37), f.black)
    }
    g.quad(
      [2.35, 0.55, s * 0.29],
      [2.35, 0.55, s * 0.91],
      [2.35, 0.89, s * 0.91],
      [2.35, 0.89, s * 0.29],
      f.ice,
    )
    g.quad(
      [-2.35, 0.56, s * 0.28],
      [-2.35, 0.56, s * 0.91],
      [-2.35, 0.89, s * 0.91],
      [-2.35, 0.89, s * 0.28],
      f.red,
    )
    g.quad(
      [2.05, 0.55, s * 0.94],
      [2.35, 0.55, s * 0.94],
      [2.35, 0.88, s * 0.94],
      [2.05, 0.88, s * 0.94],
      f.ice,
    )
    g.quad(
      [-2.3, 0.55, s * 0.94],
      [-2.06, 0.55, s * 0.94],
      [-2.06, 0.88, s * 0.94],
      [-2.3, 0.88, s * 0.94],
      f.red,
    )
  }
  g.quad([-2.52, 0.042, -1.04], [2.52, 0.042, -1.04], [2.52, 0.042, 1.04], [-2.52, 0.042, 1.04], f.black)
  return geometry(g.finish())
}
function traffic(roads: Route[], tier: Tier, u: Sky) {
  const cars = fleet(roads, tier === 'low' ? 0.32 : tier === 'medium' ? 0.65 : 1)
  const group = new T.Group()
  const simple = saloon(),
    detailed = geometry(motorcar())
  const body = new T.InstancedMesh(
    simple,
    new T.ShaderMaterial({
      uniforms: u,
      side: T.DoubleSide,
      vertexShader: `
    attribute float finish;
    varying vec3 vP,paint,n;
    varying float m;
    void main(){
      m=finish;
      paint=instanceColor;
      n=normalize(mat3(instanceMatrix)*normal);
      vP=(instanceMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
    }`,
      fragmentShader: `${common}
    varying vec3 paint,n;
    varying float m;
    void main(){
      float id=floor(m+.5);
      vec3 c=paint*(.68+.27*dot(n,vec3(-.78,.85,.15)))*(.27+.73*uLight);
      vec3 eye=normalize(cameraPosition-vP);
      vec3 r=reflect(-eye,normalize(n));
      float shine=pow(1.-min(1.,abs(dot(eye,n))),3.);
      vec3 env=mix(uMid,heaven(r),.72);
      c+=env*(.13+.38*shine)+.11*pow(max(0.,dot(r,uDir)),28.);
      if(id==${f.smoked}.)c=mix(vec3(.02,.041,.067),env,.24+.28*shine);
      if(id==${f.etched}.)c=mix(vec3(.26,.29,.37),env,.48);
      if(id==${f.ivory}.)c=vec3(.9,.89,.842)*(.45+.53*uLight);
      if(id==${f.black}.)c=vec3(.038,.039,.052);
      if(id==${f.ice}.)c=vec3(1.,.946,.773)*(.69+1.42*uGlow);
      if(id==${f.red}.)c=vec3(1.,.098,.029)*(.68+.94*uGlow);
      gl_FragColor=vec4(air(c),1.);
    }`,
    }),
    cars.length,
  )
  const lights = new T.InstancedMesh(
    new T.PlaneGeometry(16, 4).rotateX(-Math.PI / 2).translate(3.6, 0.11, 0),
    new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 ground;
      void main(){ground=position.xz;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float uGlow;varying vec2 ground;
    void main(){
      float x=ground.x;
      float width=.34+.112*max(0.,x-2.);
      float d=(abs(ground.y)-.64)/width;
      float cone=smoothstep(1.98,2.65,x)*(1.-smoothstep(2.51,11.4,x));
      float tail=smoothstep(-4.35,-2.5,x)*(1.-smoothstep(-2.6,-2.1,x));
      vec3 rgb=cone*vec3(.686,.675,.527)+tail*vec3(.9,.055,.01);
      gl_FragColor=vec4(rgb,exp(-1.58*d*d)*uGlow*uGlow*.86);
    }`,
    }),
    cars.length,
  )
  group.add(body, lights)
  body.frustumCulled = lights.frustumCulled = false
  body.instanceMatrix.setUsage(T.DynamicDrawUsage)
  lights.instanceMatrix = body.instanceMatrix
  const palette = [
    '#fcf5e9',
    '#eeefef',
    '#e6e3e0',
    '#a3acb3',
    '#181e27',
    '#273d4f',
    '#9a1f25',
    '#2d6e72',
    '#303742',
    '#e1cfac',
  ].map((s) => new T.Color(s).convertLinearToSRGB())
  body.instanceColor = new T.InstancedBufferAttribute(new Float32Array(cars.length * 3), 3).setUsage(
    T.DynamicDrawUsage,
  )
  const p = { x: 0, z: 0, tx: 1, tz: 0 },
    matrix = new T.Matrix4(),
    frustum = new T.Frustum()
  const bounds = new T.Sphere(new T.Vector3(), 14)
  const update = (camera: T.Camera) => {
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    const street = camera.position.y < 11
    body.geometry = street ? detailed : simple
    let count = 0
    for (const car of cars) {
      roadPosition(car.road, car.start + u.uClock.value * car.speed, car.offset, p)
      bounds.center.set(p.x, 1, p.z)
      if (
        !frustum.intersectsSphere(bounds) ||
        (street && camera.position.distanceToSquared(bounds.center) > 550 * 550)
      )
        continue
      const size = car.size,
        s = car.speed > 0 ? size : -size
      matrix.set(
        p.tx * s,
        0,
        -p.tz * s,
        p.x,
        0,
        size > 1.1 ? 1.32 : 1,
        0,
        0.19,
        p.tz * s,
        0,
        p.tx * s,
        p.z,
        0,
        0,
        0,
        1,
      )
      body.setMatrixAt(count, matrix)
      body.setColorAt(count++, palette[Math.floor(car.paint * palette.length)])
    }
    lights.visible = u.uGlow.value > 0.12 && tier !== 'low'
    body.count = lights.count = count
    body.instanceMatrix.needsUpdate = true
    body.instanceColor!.needsUpdate = true
  }
  return {
    group,
    update,
    dispose() {
      ;(body.geometry === simple ? detailed : simple).dispose()
      disposeTree(group)
    },
  }
}
export default function Traffic({ roads, u, tier }: { roads: Route[]; u: Sky; tier: Tier }) {
  const scene = useMemo(() => traffic(roads, tier, u), [roads, tier, u])
  useFrame(({ camera }) => scene.update(camera), -2)
  useEffect(() => () => scene.dispose(), [scene])
  return <primitive object={scene.group} />
}
