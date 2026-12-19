// Schematic section study in arbitrary scene units. No supplier dimensions or CAD.
import { Document, NodeIO } from '@gltf-transform/core'
import { EXTMeshoptCompression } from '@gltf-transform/extensions'
import { MeshoptEncoder } from 'meshoptimizer/encoder'
import { Shape, Path, ExtrudeGeometry, Vector2 } from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'

const doc = new Document(),
  buffer = doc.createBuffer(),
  scene = doc.createScene('Section')
const rect = (x, y, r, t) => [
  [x, y],
  [r, y],
  [r, t],
  [x, t],
]
const contour = (pts, side) => pts.map(([x, y]) => new Vector2(side * x, y))
function section(points, holes = [], side = 1, length = 4.2, bevel = 0.009) {
  const shape = new Shape(contour(points, side))
  shape.holes = holes.map((h) => new Path(contour(h, side)))
  const g = new ExtrudeGeometry(shape, {
    depth: length,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
  })
  g.translate(0, 0, -length / 2)
  return mergeVertices(g)
}
let triangles = 0
function part(name, pieces) {
  const g = mergeGeometries(pieces),
    prim = doc.createPrimitive()
  const attribute = (type, arr) => doc.createAccessor().setBuffer(buffer).setType(type).setArray(arr)
  for (const key of ['position', 'normal', 'uv'])
    prim.setAttribute(
      key === 'uv' ? 'TEXCOORD_0' : key.toUpperCase(),
      attribute(key === 'uv' ? 'VEC2' : 'VEC3', g.attributes[key].array),
    )
  prim.setIndices(attribute('SCALAR', g.index.array))
  triangles += g.index.count / 3
  const mesh = doc.createMesh(name).addPrimitive(prim)
  scene.addChild(doc.createNode(name).setMesh(mesh))
}
// The lips turn back into gasket seats. Webs divide the extrusions into chambers.
const rail = [
  [0.51, -1.67],
  [1.68, -1.67],
  [1.68, 0.22],
  [1.24, 0.22],
  [1.24, 0.11],
  [1.31, 0.11],
  [1.31, 0.16],
  [1.42, 0.16],
  [1.42, -0.07],
  [1.31, -0.07],
  [1.31, -0.02],
  [1.24, -0.02],
  [1.24, -0.43],
  [0.51, -0.43],
  [0.51, -0.51],
  [0.62, -0.51],
  [0.62, -0.66],
  [0.51, -0.66],
  [0.51, -1.42],
  [0.62, -1.42],
  [0.62, -1.57],
  [0.51, -1.57],
]
const cavities = [
  rect(0.71, -1.59, 1.59, -1.07),
  rect(0.71, -1, 1.59, -0.51),
  [
    [1.32, -0.43],
    [1.6, -0.43],
    [1.6, 0.15],
    [1.5, 0.15],
    [1.5, -0.15],
    [1.32, -0.15],
  ],
]
for (const side of [-1, 1]) {
  const frame = section(rail, cavities, side)
  const lip = section(
    [
      [0.53, -0.42],
      [0.6, -0.42],
      [0.6, -0.27],
      [0.71, -0.27],
      [0.71, -0.22],
      [0.53, -0.22],
    ],
    [],
    side,
  )
  const bead = section(
    [
      [0.8, -0.4],
      [1.2, -0.4],
      [1.2, 0.22],
      [0.78, 0.22],
      [0.78, 0.13],
      [0.87, 0.13],
      [0.87, 0.07],
      [0.78, 0.07],
      [0.78, -0.19],
      [0.87, -0.19],
      [0.87, -0.25],
      [0.8, -0.25],
    ],
    [rect(0.94, -0.33, 1.13, 0.14)],
    side,
  )
  part(side < 0 ? 'inner' : 'outer', [frame, lip, bead])
}
part(
  'bridge',
  [-0.585, -1.495].map((y) =>
    section(
      [
        [-0.6, y - 0.06],
        [-0.48, y - 0.06],
        [-0.42, y - 0.025],
        [0.42, y - 0.025],
        [0.48, y - 0.06],
        [0.6, y - 0.06],
        [0.6, y + 0.06],
        [0.48, y + 0.06],
        [0.42, y + 0.025],
        [-0.42, y + 0.025],
        [-0.48, y + 0.06],
        [-0.6, y + 0.06],
      ],
      [],
      1,
      4.16,
      0.004,
    ),
  ),
)
part(
  'gaskets',
  [-1, 1].map((side) =>
    section(
      [
        [0.405, 0.22],
        [0.51, 0.03],
        [0.46, -0.05],
        [0.43, -0.22],
        [0.53, -0.18],
        [0.59, -0.15],
        [0.77, -0.15],
        [0.77, 0.2],
        [0.6, 0.2],
        [0.54, 0.18],
        [0.44, 0.27],
      ],
      [rect(0.58, -0.09, 0.71, 0.13)],
      side,
      4.18,
      0.006,
    ),
  ),
)
part(
  'glazing',
  [-1, 1].map((side) => section(rect(0.27, -0.28, 0.39, 1.96), [], side, 4.12, 0.012)),
)
part('spacer', [
  section(rect(-0.26, -0.27, 0.26, -0.08), [rect(-0.22, -0.235, 0.22, -0.115)], 1, 4.1, 0.005),
])
await MeshoptEncoder.ready
doc
  .createExtension(EXTMeshoptCompression)
  .setRequired(true)
  .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER })
await new NodeIO()
  .registerExtensions([EXTMeshoptCompression])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
  .write('public/section-study.glb', doc)
console.log(triangles, 'triangles')
