import * as T from 'three'
import { sites } from '../data/load'
import { Batch, colored, type V } from '../materials/library'
import { random } from './shape'
import { roadPosition, type Route } from './roads'
import type { Tier } from '../quality/tiers'
import { common, type Sky } from '../materials/atmosphere'

// One palm mesh reused along the promenade, the roadside and the forecourts.
function datePalm(tier: Tier) {
  const g = new Batch(),
    low = tier === 'low'
  g.add(
    new T.CylinderGeometry(0.175, 0.32, 8.36, 6),
    [0.19, 4.16, 0],
    [1, 1, 1],
    '#77553c',
    [0, 0, -0.047],
  )
  g.cylinder([0.39, 8.21, 0], 0.42, 0.84, '#76522e', 6)
  const n = low ? 9 : 15
  const leaves = new T.BufferGeometry(),
    vertices: number[] = [],
    colors: number[] = []
  const fill = (p: V, color: T.Color) => {
    vertices.push(...p)
    colors.push(color.r, color.g, color.b)
  }
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      spread = i % 3 === 0 ? 2.32 : 3.77,
      rise = i % 3 === 0 ? 3.52 : 1.24 + (i % 4) * 0.42
    const color = new T.Color(['#829b4a', '#57703d', '#345b40', '#516f35'][i % 4])
    const point = (t: number, s: number): V => {
      const w = Math.sin(t * Math.PI) * s * 0.53
      return [
        0.39 + Math.sin(a) * spread * t + Math.cos(a) * w,
        8.47 + rise * t - 3.6 * t * t + 1.19 * Math.sin(Math.PI * t) - Math.abs(w) * 0.56,
        Math.cos(a) * spread * t - Math.sin(a) * w,
      ]
    }
    const steps = low ? 2 : 4
    for (let j = 0; j < steps; j++)
      for (const side of [-1, 1]) {
        const a = j / steps,
          b = (j + 1) / steps
        const c = color.clone().multiplyScalar(0.83 + 0.23 * a)
        for (const p of [
          point(a, 0),
          point(b, 0),
          point(b, side),
          point(a, side),
          point(a, 0),
          point(b, side),
        ])
          fill(p, c)
      }
  }
  leaves.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  leaves.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  leaves.computeVertexNormals()
  g.parts.push(leaves)
  const tree = g.join()
  const xyz = tree.attributes.position
  const parts = new Float32Array(xyz.count * 2)
  for (let i = 0; i < vertices.length / 3; i++) {
    const j = xyz.count - vertices.length / 3 + i
    const k = i % 6
    const t = Math.floor(i / 12) % (low ? 2 : 4)
    parts[j * 2] = 1 + (t + (k === 1 || k === 2 || k === 5 ? 1 : 0)) / (low ? 2 : 4)
    parts[j * 2 + 1] = k === 2 || k === 3 || k === 5 ? 1 : 0
  }
  tree.setAttribute('leaf', new T.BufferAttribute(parts, 2))
  return tree
}
export function planting(roads: Route[], tier: Tier, u: Sky) {
  const group = new T.Group(),
    rand = random(936)
  const palms = new T.InstancedMesh(
    datePalm(tier),
    new T.ShaderMaterial({
      uniforms: u,
      vertexColors: true,
      side: T.DoubleSide,
      vertexShader: `attribute vec2 leaf;varying vec3 vP,c;varying vec2 st;
    void main(){
      vP=(instanceMatrix*vec4(position,1.)).xyz;
      st=leaf;
      c=sqrt(color)*(.74+.26*abs(normal.y));
      gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
    }`,
      fragmentShader: `${common}
      varying vec3 c; varying vec2 st;
      void main(){
        vec3 col=c;
        if(st.x>.5){
          float uv=51.*st.x-3.*st.y;
          float v=fract(uv);
          if(st.y>.09 && v<st.y*.58 && fwidth(uv)<.9)discard;
          col*=.64+.49*(1.-v)+.25*st.y;
        }else{
          col*=.82+.18*sin(vP.y*29.)+.38*noise(vP.xy*8.);
        }
        col*=.31+.82*uLight;
        col+=vec3(.46,.22,.05)*exp(-.54*max(0.,vP.y))*uGlow;
        gl_FragColor=vec4(air(col),1.);
      }`,
    }),
    560,
  )
  const object = new T.Object3D()
  let trees = 0,
    posts = 0
  const place = (x: number, z: number, y = 0) => {
    object.position.set(x, y, z)
    object.rotation.y = rand() * 6.28
    object.scale.setScalar(0.8 + rand() * 0.56)
    object.updateMatrix()
    palms.setMatrixAt(trees++, object.matrix)
  }
  const fixture = new Batch()
  fixture.cylinder([0, 4.24, 0], 0.106, 8.48, '#505256', 5)
  for (const s of [-1, 1]) {
    fixture.box([0, 8.28, 1.13 * s], [0.14, 0.14, 2.36], '#464747')
    fixture.box([0, 8.34, 2.38 * s], [0.42, 0.28, 1.28], '#ffdb90')
  }
  const lamps = new T.InstancedMesh(
    fixture.join(),
    new T.ShaderMaterial({
      uniforms: u,
      vertexColors: true,
      vertexShader: `varying vec3 vP,albedo;
    void main(){vP=(instanceMatrix*vec4(position,1.)).xyz;albedo=color;
    gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      fragmentShader: `${common}
    varying vec3 albedo;
    void main(){vec3 c=albedo.r>.8?vec3(1.,.814,.483)*(.51+uGlow*1.27):vec3(.24,.238,.226)*uLight;
    gl_FragColor=vec4(air(c),1.);}`,
    }),
    520,
  )
  const p = { x: 0, z: 0, tx: 1, tz: 0 }
  for (const road of roads) {
    for (let d = 0; d < road.length; d += 30) {
      roadPosition(road, d, 0, p)
      object.position.set(p.x, 0.42, p.z)
      object.rotation.y = -Math.atan2(p.tz, p.tx)
      object.scale.setScalar(1)
      object.updateMatrix()
      lamps.setMatrixAt(posts++, object.matrix)
      if (road.boulevard) {
        for (const delta of [2, 17]) {
          roadPosition(road, d + delta, 19.55, p)
          place(p.x, p.z, 0.41)
        }
      }
    }
  }
  const courts = new Batch()
  for (const b of sites) {
    const t = b.towers[0]
    if (!t.model) continue
    const [x, , z] = b.mapPosition
    const span = t.model === 'katara' ? 129 : t.model === 'palm' ? 67 : Math.max(37, t.params.w + 5)
    const front = t.model === 'katara' ? 42 : t.model === 'palm' ? 35 : t.model === 'aspire' ? 39 : 32
    courts.box([x, 0.04, z], [span * 2, 0.19, front * 2], '#ad9b87')
    for (const sign of [-1, 1]) {
      const rows =
        t.model === 'katara'
          ? [
              [11, 65],
              [87, span],
            ]
          : [[11, span]]
      for (const [a, b] of rows) {
        const width = b - a
        courts.box([x + (sign * (a + b)) / 2, 0.18, z + front], [width, 0.45, 5], '#c6b79d')
        courts.box([x + (sign * (a + b)) / 2, 0.41, z + front], [width - 0.62, 0.16, 4.54], '#52693f')
        for (let dx = a + 2; dx < b; dx += 9.25) place(x + sign * dx, z + front, 0.45)
      }
      if (t.model !== 'katara')
        for (let dz = -19; dz <= 17; dz += 11) place(x + sign * (span - 0.96), z + dz)
    }
  }
  palms.count = trees
  lamps.count = posts
  group.add(palms, lamps, new T.Mesh(courts.join(), colored()))
  return group
}
