import type { Tower } from '@/lib/data/schemas'
import { Mesh, Texture, type Group } from 'three'
import { disposeTree } from '@/lib/materials/library'
export async function loadShell(
  data: NonNullable<Tower['override']>,
  gl: import('three').WebGLRenderer,
) {
  const [{ GLTFLoader }, { MeshoptDecoder }, { KTX2Loader }] = await Promise.all([
    import('three/examples/jsm/loaders/GLTFLoader.js'),
    import('three/examples/jsm/libs/meshopt_decoder.module.js'),
    import('three/examples/jsm/loaders/KTX2Loader.js'),
  ])
  const textures = new KTX2Loader().setTranscoderPath('/basis/').detectSupport(gl)
  try {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(textures)
    const { scene } = await loader.loadAsync(data.url)
    scene.position.fromArray(data.offset)
    scene.rotation.y = data.rotY
    scene.scale.setScalar(data.scale)
    return scene
  } finally {
    textures.dispose()
  }
}
export function unloadShell(group: Group) {
  group.traverse((obj) => {
    if (obj instanceof Mesh) {
      for (const m of Array.isArray(obj.material) ? obj.material : [obj.material])
        for (const v of Object.values(m)) if (v instanceof Texture) v.dispose()
    }
  })
  disposeTree(group)
}
