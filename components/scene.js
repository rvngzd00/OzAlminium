import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'meshoptimizer/decoder'
// Only used for the schematic hollow section. Reduce indirect light into the
// bore from both cut ends, and vary roughness along the extrusion direction.
function brushedSection(mesh) {
  const mat = mesh.material
  mat.metalness = 0.92
  mat.roughness = 0.3
  mat.color.setHex(0xc3cbd2)
  mesh.geometry.computeBoundingBox()
  const end = mesh.geometry.boundingBox.max.z
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.cutEnd = { value: end }
    shader.vertexShader =
      'varying vec3 localPos; varying float inward;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
       localPos = position;
       inward = -dot(position.xy,normal.xy);`,
      )
    shader.fragmentShader =
      'varying vec3 localPos; varying float inward; uniform float cutEnd;\n' +
      shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
      float grain=fract(sin(dot(localPos.xy,vec2(417.1,831.7))) * 4218.47);
      roughnessFactor += (grain - .5) * .095;`,
        )
        .replace(
          '#include <aomap_fragment>',
          `#include <aomap_fragment>
      float depth = max(0., cutEnd-abs(localPos.z));
      float exposure=mix(1.,.04+.48*exp(-2.2*depth),smoothstep(.0,.4,inward));
      reflectedLight.indirectDiffuse *= exposure;
      reflectedLight.indirectSpecular *= exposure;
      reflectedLight.directDiffuse *= exposure;
      reflectedLight.directSpecular *= exposure;`,
        )
  }
}

export async function mount(el, file, parts, choose, fail, signal) {
  const bytes = await fetch(file, { signal })
  if (!bytes.ok) throw Error('model')
  const { scene: root } = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(await bytes.arrayBuffer(), '/')
  // The GLTF root is a Group. Three reads IBL and background from a Scene.
  const scene = new T.Scene()
  scene.add(root)
  const dispose = () =>
    scene.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
  if (signal.aborted) {
    dispose()
    return
  }
  const canvas = document.createElement('canvas'),
    gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl) {
    dispose()
    throw Error('WebGL unavailable')
  }
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(innerWidth < 700 ? 1.5 : 2, devicePixelRatio))
  const room = new RoomEnvironment()
  const pmrem = new T.PMREMGenerator(renderer)
  const environment = pmrem.fromScene(room, 0.06)
  pmrem.dispose()
  room.dispose()
  scene.environment = environment.texture
  renderer.toneMapping = T.ACESFilmicToneMapping
  const isProfile = file === '/profile.glb'
  if (isProfile)
    root.traverse((o) => {
      if (o.isMesh) brushedSection(o)
    })
  scene.environmentIntensity = isProfile ? 1 : 0.52
  let animation,
    progress = 0
  el.prepend(canvas)
  const cam = isProfile
    ? new T.PerspectiveCamera(28, 1, 0.1, 80)
    : new T.OrthographicCamera(-6, 6, 4.35, -4.35, 0.1, 80)
  cam.position.set(8, 6, 14)
  if (isProfile) {
    cam.position.set(11, 6, 12)
    cam.zoom = 1.18
  }
  const controls = new OrbitControls(cam, canvas)
  controls.enablePan = false
  controls.enableDamping = false
  controls.minDistance = 7
  controls.maxDistance = 30
  controls.minZoom = 0.72
  controls.maxZoom = 3
  const light = new T.DirectionalLight(0xffefd9, 2.4)
  light.position.set(-5, 9, 7)
  scene.add(light, new T.HemisphereLight(0xffffff, 0xaaa9ac, 2))
  const marks = el.querySelectorAll('.mark'),
    nodes = parts.map((p) => scene.getObjectByName(p.node))
  const starts = nodes.map((n) => n?.position.clone())
  function render() {
    renderer.render(scene, cam)
    marks.forEach((b, i) => {
      const p = new T.Vector3(...parts[i].position).project(cam)
      b.style.left = (p.x + 1) * 50 + '%'
      b.style.top = (1 - p.y) * 50 + '%'
      b.hidden = Math.abs(p.x) > 0.95 || Math.abs(p.y) > 0.94
    })
  }
  function resize() {
    const w = el.clientWidth,
      h = el.clientHeight
    if (!w || !h) return
    const x = Math.max(6, (4.35 * w) / h)
    if (isProfile) cam.aspect = w / h
    else Object.assign(cam, { left: -x, right: x, top: (x * h) / w, bottom: (-x * h) / w })
    cam.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    render()
  }
  const obs = new ResizeObserver(resize)
  obs.observe(el)
  controls.addEventListener('change', render)
  let down
  canvas.onpointerdown = (e) => (down = [e.clientX, e.clientY])
  canvas.onclick = (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return
    const ray = new T.Raycaster()
    ray.setFromCamera(
      { x: (e.offsetX / el.clientWidth) * 2 - 1, y: 1 - (e.offsetY / el.clientHeight) * 2 },
      cam,
    )
    let o = ray.intersectObject(scene, true)[0]?.object
    while (o) {
      const i = nodes.indexOf(o)
      if (i >= 0) {
        choose(i)
        break
      }
      o = o.parent
    }
  }
  canvas.addEventListener('webglcontextlost', fail, { once: true })
  signal.addEventListener(
    'abort',
    () => {
      canvas.removeEventListener('webglcontextlost', fail)
      marks.forEach((b) => {
        b.hidden = false
      })
      obs.disconnect()
      controls.removeEventListener('change', render)
      controls.dispose()
      dispose()
      cancelAnimationFrame(animation)
      environment.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
    { once: true },
  )
  resize()
  return {
    select(index) {
      nodes.forEach((node, i) =>
        node?.traverse((o) => {
          if (o.isMesh && nodes.length > 1) o.material.emissive?.set(i === index ? 0x623018 : 0)
        }),
      )
      render()
    },
    explode(f) {
      cancelAnimationFrame(animation)
      const start = performance.now(),
        from = progress
      if (from === f) return
      function draw(now) {
        const t = Math.min(1, (now - start) / 650)
        progress = from + (f - from) * t * t * (3 - 2 * t)
        nodes.forEach((node, i) => {
          const p = parts[i]
          if (node && p.axis)
            node.position
              .copy(starts[i])
              .addScaledVector(
                new T.Vector3(...p.axis),
                T.MathUtils.clamp(progress * parts.length - p.order, 0, 1),
              )
        })
        render()
        if (t < 1) animation = requestAnimationFrame(draw)
      }
      animation = requestAnimationFrame(draw)
    },
    move(action) {
      if (action === 'reset') controls.reset()
      if (action === 'left' || action === 'right')
        cam.position.applyAxisAngle(new T.Vector3(0, 1, 0), action === 'left' ? -0.35 : 0.35)
      if (action === 'in' || action === 'out')
        cam.zoom = T.MathUtils.clamp(cam.zoom * (action === 'in' ? 1.24 : 1 / 1.24), 0.72, 3)
      if (action === 'front' || action === 'side') {
        cam.position.set(...(action === 'front' ? [0, 0, 18] : [18, 0, 0]))
        cam.zoom = 1
      }
      cam.updateProjectionMatrix()
      controls.update()
      render()
    },
  }
}
