import { Document, NodeIO } from '@gltf-transform/core'
import { EXTMeshoptCompression } from '@gltf-transform/extensions'
import { MeshoptEncoder } from 'meshoptimizer/encoder'
import { Shape, Path, ExtrudeGeometry, BoxGeometry, Color, Vector3, OrthographicCamera } from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { zones, profile } from '../lib/hotspots.js'
import sharp from 'sharp'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
await MeshoptEncoder.ready
const log = []
for (const kind of ['building', 'building-mobile', 'profile']) {
  const mobile = kind.endsWith('mobile'),
    product = kind === 'profile',
    registry = product ? profile : zones
  const sections = {}
  function box(group, color, x, y, z, w, h, d) {
    const name = registry[group]?.node || 'structure'
    ;((sections[name] ??= {})[color] ??= []).push(new BoxGeometry(w, h, d).translate(x, y, z))
  }
  const metal = 0xc6cece,
    frame = 0x293d49,
    glass = 0x698ea1,
    stone = 0xe7dfd1,
    copper = 0xb67c53
  if (product) {
    // Preserve the illustrative box section and model units. A continuous
    // perimeter gives the cut ends and inner walls a clean highlight.
    function perimeter(path, x, y, r) {
      path.moveTo(-x + r, -y)
      path.lineTo(x - r, -y)
      path.quadraticCurveTo(x, -y, x, -y + r)
      path.lineTo(x, y - r)
      path.quadraticCurveTo(x, y, x - r, y)
      path.lineTo(-x + r, y)
      path.quadraticCurveTo(-x, y, -x, y - r)
      path.lineTo(-x, -y + r)
      path.quadraticCurveTo(-x, -y, -x + r, -y)
      return path
    }
    const contour = perimeter(new Shape(), 1, 1.34, 0.09)
    contour.holes.push(perimeter(new Path(), 0.9, 1.24, 0.05))
    const extrusion = new ExtrudeGeometry(contour, {
      depth: 7.08,
      bevelSegments: 4,
      bevelSize: 0.01,
      bevelThickness: 0.01,
      curveSegments: 8,
    })
    extrusion.translate(0, 0, -3.54)
    sections[profile[0].node] = { [metal]: [mergeVertices(extrusion)] }
  } else {
    box(-1, frame, 0, -0.08, 0, 7.94, 5.02, 3.84)
    for (let i = 0; i < 4; i++) box(-1, stone, 0, -2.61 + i * 1.73, 0, 8.35, 0.2, 4.52)
    for (let j = 0; j < 3; j++) {
      const y = -1.75 + j * 1.73
      for (let k = 0; k < 8; k++) {
        const x = k - 3.5,
          g = !j && [3, 4].includes(k) ? 1 : 0
        for (const sign of [-1, 1]) {
          box(
            sign === 1 ? g : -1,
            (j + k) % 3 === 0 ? 0x527387 : glass,
            x,
            y,
            sign * 1.94,
            0.945,
            1.49,
            0.1,
          )
          box(-1, frame, x - 0.49, y, sign * 2, 0.056, 1.55, 0.14)
          if (!mobile) box(-1, frame, x, y + 0.42, sign * 2, 1, 0.038, 0.1)
        }
      }
      for (const sign of [-1, 1])
        for (let k = 0; k < 4; k++) {
          box(sign === 1 ? 4 : -1, k === 3 ? 0xb7b2ac : 0xd9cec0, sign * 4, y, k - 1.5, 0.1, 1.5, 0.96)
        }
    }
    for (let k = 0; k < (mobile ? 8 : 13); k++)
      box(2, copper, 1.05 + k * (mobile ? 0.39 : 0.24), 0.03, 2.31, 0.1, 5.1, 0.42)
    for (let k = 0; k < 4; k++) box(3, glass, -1.35 + 0.9 * k, 2.8, -0.4, 0.84, 0.42, 1.76)
    box(3, frame, 0, 2.66, -0.4, 3.85, 0.22, 2)
    box(1, metal, 0, -1.72, 2.08, 0.08, 1.54, 0.12)
    box(1, metal, 0, -0.99, 2.25, 2.2, 0.11, 0.84)
  }
  const doc = new Document(),
    buf = doc.createBuffer(),
    scene = doc.createScene(kind)
  let triangles = 0
  const W = 1280,
    H = 928,
    Z = new Float32Array(W * H).fill(Infinity),
    pixels = Buffer.alloc(W * H * 4)
  const cam = new OrthographicCamera(-6, 6, 4.35, -4.35, 0.1, 80)
  cam.position.set(8, 6, 14)
  cam.lookAt(0, 0, 0)
  cam.updateMatrixWorld()
  function paint(g, color) {
    const v = g.attributes.position,
      n = g.attributes.normal
    const points = Array.from({ length: v.count }, (_, i) => {
      const a = new Vector3().fromBufferAttribute(v, i).project(cam)
      return [((a.x + 1) * W) / 2, ((1 - a.y) * H) / 2, a.z]
    })
    const light = new Vector3(-0.25, 0.84, 0.43).normalize()
    for (let i = 0; i < g.index.count; i += 3) {
      const ia = g.index.getX(i)
      const [[x, y, z], [a, b, c], [d, e, f]] = [
        points[ia],
        points[g.index.getX(i + 1)],
        points[g.index.getX(i + 2)],
      ]
      const den = (b - e) * (x - d) + (d - a) * (y - e)
      if (den >= 0) continue
      const intensity = 0.57 + 0.54 * new Vector3().fromBufferAttribute(n, ia).dot(light)
      for (let j = Math.floor(Math.min(y, b, e)); j <= Math.max(y, b, e); j++)
        for (let k = Math.floor(Math.min(x, a, d)); k <= Math.max(x, a, d); k++) {
          const u = ((b - e) * (k - d) + (d - a) * (j - e)) / den,
            v = ((e - y) * (k - d) + (x - d) * (j - e)) / den,
            w = 1 - u - v
          if (Math.min(u, v, w) < -1e-5) continue
          const idx = j * W + k,
            depth = u * z + v * c + w * f
          if (depth >= Z[idx]) continue
          Z[idx] = depth
          for (let l = 0; l < 3; l++)
            pixels[4 * idx + l] = Math.min(255, ((color >> (16 - 8 * l)) & 255) * intensity)
          pixels[4 * idx + 3] = 255
        }
    }
  }
  for (const [name, batches] of Object.entries(sections)) {
    const mesh = doc.createMesh(name)
    for (const [color, geos] of Object.entries(batches)) {
      const g = mergeGeometries(geos),
        p = doc.createPrimitive()
      triangles += g.index.count / 3
      paint(g, +color)
      for (const key of ['position', 'normal'])
        p.setAttribute(
          key.toUpperCase(),
          doc.createAccessor().setBuffer(buf).setType('VEC3').setArray(g.attributes[key].array),
        )
      p.setIndices(doc.createAccessor().setBuffer(buf).setType('SCALAR').setArray(g.index.array))
      p.setMaterial(
        doc
          .createMaterial()
          .setBaseColorFactor([...new Color(+color).toArray(), 1])
          .setMetallicFactor(0.27)
          .setRoughnessFactor(0.46),
      )
      mesh.addPrimitive(p)
    }
    scene.addChild(doc.createNode(name).setMesh(mesh))
  }
  doc
    .createExtension(EXTMeshoptCompression)
    .setRequired(true)
    .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER })
  const io = new NodeIO()
    .registerExtensions([EXTMeshoptCompression])
    .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
  const data = await io.writeBinary(doc)
  fs.writeFileSync('public/' + kind + '.glb', data)
  await sharp(pixels, { raw: { width: W, height: H, channels: 4 } })
    .webp()
    .toFile('public/' + kind + '.webp')
  log.push({
    id: kind,
    status: 'conceptual',
    source: 'scripts/models.mjs',
    approvedBy: null,
    approvedAt: null,
    triangles,
    bytes: data.length,
    checksum: createHash('sha256').update(data).digest('hex'),
    registry,
  })
}
fs.writeFileSync('cms/models.json', JSON.stringify(log, null, 2))
