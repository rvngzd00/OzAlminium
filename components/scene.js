import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'meshoptimizer/decoder'
import { finishes, study } from '../lib/section'

// Distance from the cut face controls occlusion inside the hollow extrusion.
function metalSurface() {
  const mat = new T.MeshPhysicalMaterial({ anisotropy: 0.28 })
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 localPos; varying vec3 localNorm;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      localPos=position; localNorm=normal;`,
      )
    shader.fragmentShader =
      'varying vec3 localPos; varying vec3 localNorm;\n' +
      shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
      float grain=fract(sin(dot(localPos.xy,vec2(417.1,831.7))) * 4218.47);
      roughnessFactor += (grain - .5) * .075;`,
        )
        .replace(
          '#include <aomap_fragment>',
          `#include <aomap_fragment>
      vec2 p=vec2(abs(localPos.x),localPos.y);
      bool inChamber=(p.x>.69 && p.x<1.62 && p.y> -1.62 && p.y< -.49)
        || (p.x>1.3 && p.x<1.62 && p.y>=-.49 && p.y<.17)
        || (p.x>.92 && p.x<1.15 && p.y>-.36 && p.y<.16);
      float depth=max(0.,2.1-abs(localPos.z));
      float ao=inChamber ? .004+.48*exp(-7.*depth) : 1.;
      ao=mix(ao,1.,smoothstep(.2,.8,abs(localNorm.z)));
      reflectedLight.indirectDiffuse *= ao;
      reflectedLight.indirectSpecular *= ao;
      reflectedLight.directDiffuse *= ao;
      reflectedLight.directSpecular *= ao;`,
        )
  }
  return mat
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
  const isProfile = file === study.file
  if (isProfile) renderer.toneMappingExposure = 0.85
  const metals = []
  if (isProfile) {
    for (const { node } of parts)
      root.getObjectByName(node).traverse((o) => {
        if (!o.isMesh) return
        o.material.dispose()
        if (node === 'inner' || node === 'outer') {
          o.material = metalSurface()
          metals.push(o.material)
        } else if (node === 'glazing') {
          o.material = new T.MeshPhysicalMaterial({
            color: 0x62969f,
            transparent: true,
            opacity: 0.38,
            roughness: 0.08,
            metalness: 0.1,
            ior: 1.52,
            clearcoat: 1,
            depthWrite: false,
            side: T.DoubleSide,
          })
          // A longer optical path makes the sawn edge darker than the face.
          o.material.onBeforeCompile = (shader) => {
            shader.vertexShader =
              'varying float edge;\n' +
              shader.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
            edge=1.-abs(normal.x);`,
              )
            shader.fragmentShader =
              'varying float edge;\n' +
              shader.fragmentShader.replace(
                '#include <opaque_fragment>',
                `
            outgoingLight=mix(outgoingLight,vec3(.018,.114,.13),edge*.86);
            diffuseColor.a+=edge*.52;
            #include <opaque_fragment>`,
              )
          }
        } else
          o.material = new T.MeshStandardMaterial(
            node === 'spacer'
              ? { color: 0x788387, metalness: 0.8, roughness: 0.4 }
              : { color: 0x171b1f, roughness: 0.64 },
          )
        o.castShadow = node !== 'glazing'
        o.receiveShadow = true
      })
  } else if (file.startsWith('/building')) {
    root.traverse((o) => {
      if (!o.isMesh) return
      o.castShadow = o.receiveShadow = true
      const color = o.material.color
      if (color.b > color.r * 1.6) {
        o.material.metalness = 0.72
        o.material.roughness = 0.19
      } else if (color.r > color.b * 1.7) {
        o.material.metalness = 0.72
        o.material.roughness = 0.36
      }
    })
  }
  scene.environmentIntensity = isProfile ? 1.04 : 0.78
  let animation,
    progress = 0
  el.prepend(canvas)
  const cam = isProfile
    ? new T.PerspectiveCamera(28, 1, 0.1, 80)
    : new T.OrthographicCamera(-6, 6, 4.35, -4.35, 0.1, 80)
  cam.position.set(8, 6, 14)
  if (isProfile) {
    cam.position.set(9, 6.7, 11)
    cam.zoom = 1.18
  }
  const home = cam.position.clone()
  const controls = new OrbitControls(cam, canvas)
  controls.enablePan = false
  controls.enableDamping = false
  controls.minDistance = 7
  controls.maxDistance = 30
  controls.minZoom = 0.72
  controls.maxZoom = 3
  const light = new T.DirectionalLight(0xffefd9, 2.4)
  light.position.set(-5, 9, 7)
  scene.add(light, new T.HemisphereLight(0xffffff, 0xaaa9ac, 1.2))
  if (isProfile || file.startsWith('/building')) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    light.castShadow = true
    light.shadow.mapSize.set(1024, 1024)
    Object.assign(light.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.5, far: 30 })
    light.shadow.normalBias = 0.018
    light.shadow.radius = 9
    const floor = new T.Mesh(new T.PlaneGeometry(34, 34), new T.ShadowMaterial({ opacity: 0.16 }))
    floor.rotation.x = -Math.PI / 2
    floor.position.y = isProfile ? -1.7 : -2.73
    floor.receiveShadow = true
    scene.add(floor)
  }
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
    if (isProfile) {
      cam.aspect = w / h
      cam.fov = 28 / Math.min(1, cam.aspect / 1.1)
    } else Object.assign(cam, { left: -x, right: x, top: (x * h) / w, bottom: (-x * h) / w })
    cam.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    render()
  }
  const obs = new ResizeObserver(resize)
  obs.observe(el)
  controls.addEventListener('change', render)
  let cameraAnimation,
    lastSpread = 0
  const cancelMove = () => {
    cancelAnimationFrame(cameraAnimation)
    cameraAnimation = null
  }
  controls.addEventListener('start', cancelMove)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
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
      cancelMove()
      light.shadow.dispose()
      environment.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
    { once: true },
  )
  resize()
  return {
    finish(index) {
      const [, , color, metalness, roughness, anisotropy] = finishes[index]
      for (const mat of metals) {
        mat.color.set(color)
        Object.assign(mat, { metalness, roughness, anisotropy })
        mat.needsUpdate = true
      }
      render()
    },
    select(index) {
      nodes.forEach((node, i) =>
        node?.traverse((o) => {
          if (o.isMesh && nodes.length > 1)
            o.material.emissive?.set(i === index ? (isProfile ? 0x15100b : 0x623018) : 0)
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
        const t = reduced.matches ? 1 : Math.min(1, (now - start) / 650)
        progress = from + (f - from) * t * t * (3 - 2 * t)
        nodes.forEach((node, i) => {
          const p = parts[i]
          if (node && p.axis)
            node.position
              .copy(starts[i])
              .addScaledVector(
                new T.Vector3(...p.axis),
                isProfile ? progress : T.MathUtils.clamp(progress * parts.length - p.order, 0, 1),
              )
        })
        if (isProfile && !cameraAnimation) {
          cam.zoom *= (1 + 0.28 * lastSpread) / (1 + 0.28 * progress)
          lastSpread = progress
          cam.updateProjectionMatrix()
        }
        render()
        if (t < 1) animation = requestAnimationFrame(draw)
      }
      animation = requestAnimationFrame(draw)
    },
    move(action) {
      cancelMove()
      const origin = cam.position.clone(),
        target = origin.clone(),
        zoom = cam.zoom
      let endZoom = zoom
      if (action === 'reset') {
        target.copy(home)
        endZoom = isProfile ? 1.18 : 1
        lastSpread = 0
      }
      if (action === 'left' || action === 'right')
        target.applyAxisAngle(new T.Vector3(0, 1, 0), action === 'left' ? -0.35 : 0.35)
      if (action === 'in' || action === 'out')
        endZoom = T.MathUtils.clamp(zoom * (action === 'in' ? 1.24 : 1 / 1.24), 0.72, 3)
      if (action === 'front' || action === 'side') {
        target.set(...(action === 'front' ? [0, 0, 15] : [15, 0, 0]))
        endZoom = isProfile ? (progress ? 1 : 1.4) : 1
      }
      const start = performance.now()
      const from = new T.Spherical().setFromVector3(origin),
        to = new T.Spherical().setFromVector3(target)
      const theta = T.MathUtils.euclideanModulo(to.theta - from.theta + Math.PI, Math.PI * 2) - Math.PI
      function draw(now) {
        const t = reduced.matches ? 1 : Math.min(1, (now - start) / 460),
          k = 1 - (1 - t) ** 3
        cam.position.setFromSphericalCoords(
          T.MathUtils.lerp(from.radius, to.radius, k),
          T.MathUtils.lerp(from.phi, to.phi, k),
          from.theta + theta * k,
        )
        cam.zoom = T.MathUtils.lerp(zoom, endZoom, k)
        cam.updateProjectionMatrix()
        controls.update()
        render()
        cameraAnimation = t < 1 ? requestAnimationFrame(draw) : null
      }
      cameraAnimation = requestAnimationFrame(draw)
    },
  }
}
