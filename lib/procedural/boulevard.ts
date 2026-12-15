import * as T from 'three'
import { common, type Sky } from '../materials/atmosphere'
import type { Route } from './roads'

// In local road coordinates x is the signed lateral offset, y the travelled
// distance. The pavement, drainage kerbs, centre planting and quay are one mesh.
export function boulevard(roads: Route[], sky: Sky) {
  const xyz: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  for (const road of roads) {
    const cross = [
      [0, 0.46],
      [1.15, 0.46],
      [1.18, 0.18],
      [9.18, 0.18],
      [9.26, 0.41],
      [11.45, 0.41],
    ]
    const section = cross
      .slice(1)
      .reverse()
      .map(([x, y]) => [-x, y])
      .concat(cross)
    if (road.boulevard) section.push([23.16, 0.41], [23.32, 0.76], [24.28, 0.76], [24.39, -1.4])
    else section.push([11.65, 0])
    section.unshift([-11.65, 0])
    const n = section.length
    for (const [i, p] of road.points.entries()) {
      for (let k = 0; k < n; k++) {
        const [x, y] = section[k],
          j = xyz.length / 3
        xyz.push(p.x - x * p.tz, y, p.z + x * p.tx)
        uv.push(x, i * road.step)
        if (i && k) indices.push(j - n - 1, j - n, j, j - n - 1, j, j - 1)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  return new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: sky,
      side: T.DoubleSide,
      vertexShader: `varying vec3 vP;varying vec2 road;
    void main(){
      road=uv;vP=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `${common}
    varying vec2 road;
    float stripe(float dist,float w,float aa){
      return (1.-smoothstep(w-aa,w+aa,abs(dist)))*min(1.,w*1.6/aa);
    }
    void main(){
      float x=abs(road.x),s=road.y;
      float aa=max(.035,fwidth(road.x)*.57);
      float grain=noise(vP.xz*2.6);
      float pole=abs(mod(s+15.,30.)-15.);
      float pool=max(0.,1.-length(vec2(x*.63,pole))*.078);
      vec3 col=vec3(.205,.212,.24)*(.87+.18*grain);
      if(x<1.17){
        col=mix(vec3(.14,.23,.11),vec3(.38,.43,.23),grain);
        if(x>1.0)col=vec3(.67,.59,.48);
      }else if(x<9.24){
        float tire=abs(mod(x-.93,3.65)-1.825);
        col*=.91+.12*smoothstep(.26,.88,abs(tire-.83));
        float edge=max(stripe(x-1.44,.105,aa),stripe(x-8.61,.098,aa));
        float lane=stripe(x-4.8,.102,aa)*step(5.6,mod(s,9.));
        col=mix(col,vec3(.884,.872,.766),max(edge,lane));
      }else{
        vec2 p=road*vec2(.78,1.21);
        vec2 seam=abs(fract(p+.5)-.5);
        float blocks=1.-smoothstep(.01,.052,min(seam.x,seam.y));
        col=mix(vec3(.66,.586,.498),vec3(.87,.799,.707),noise(road*.55));
        col*=1.-.13*blocks*(1.-smoothstep(.15,.9,aa));
        if(x<9.7)col*=.41+.59*step(1.,mod(s,2.));
        if(x>12.2 && x<14.6)col=vec3(.551,.332,.234);
        if(x>17.8 && x<21.23)col=vec3(.215,.32,.163)*(.63+.52*grain);
        if(x>23.29)col=vec3(.68,.598,.496)*(.24+.76*smoothstep(-.24,.78,vP.y));
      }
      col*=.23+.77*uLight;
      col+=uGlow*vec3(.72,.493,.221)*pool*pool*.74;
      if(road.x>23.23)col+=uGlow*vec3(.97,.66,.25)*stripe(vP.y-.54,.097,max(.03,fwidth(vP.y)*.6));
      gl_FragColor=vec4(air(col),1.);
    }`,
    }),
  )
}
