import { forwardRef, useImperativeHandle, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'

import type { Theatre, TheatreScenePosition } from '../types'
import TheatreModel from './TheatreModel'
import TheatreMarker from './TheatreMarker'

export interface TheatreSceneHandle {
  zoomIn: () => void
  zoomOut: () => void
  resetView: () => void
  focusTheatre: (theatreId: string) => void
}

interface TheatreSceneProps {
  theatres: Theatre[]
  positions: Record<string, TheatreScenePosition>
  selectedTheatreId: string | null
  onSelectTheatre: (theatre: Theatre) => void
}

const DEFAULT_CAMERA_POSITION = new THREE.Vector3(18, 18, 22)
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0)

function CityEnvironment() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
        <planeGeometry args={[180, 180]} />
        <meshStandardMaterial color="#080F1B" roughness={0.92} />
      </mesh>
      <gridHelper args={[180, 45, '#1B3047', '#142438']} position={[0, -0.1, 0]} />

      {[-24, -12, 0, 12, 24].map((offset) => (
        <group key={offset}>
          <mesh position={[offset, -0.065, 0]} receiveShadow>
            <boxGeometry args={[1.1, 0.04, 180]} />
            <meshStandardMaterial color="#142337" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.064, offset]} receiveShadow>
            <boxGeometry args={[180, 0.04, 1.1]} />
            <meshStandardMaterial color="#142337" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {[-24, -12, 0, 12, 24].map((offset) => (
        <group key={`lane-${offset}`}>
          {Array.from({ length: 18 }, (_, index) => (
            <mesh key={index} position={[offset, -0.035, -68 + index * 8]}>
              <boxGeometry args={[0.045, 0.015, 2.8]} />
              <meshBasicMaterial color="#64778D" transparent opacity={0.3} />
            </mesh>
          ))}
        </group>
      ))}

      {[
        [-32, -22, 7, 9], [31, -27, 9, 6], [-34, 28, 8, 7],
        [34, 30, 7, 10], [-12, -38, 6, 8], [17, 39, 10, 6],
      ].map(([x, z, width, depth], index) => (
        <mesh key={index} position={[x, 0.12, z]} receiveShadow>
          <boxGeometry args={[width, 0.24, depth]} />
          <meshStandardMaterial color="#17283A" metalness={0.28} roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

const SceneContent = forwardRef<TheatreSceneHandle, TheatreSceneProps>(
  function SceneContent({ theatres, positions, selectedTheatreId, onSelectTheatre }, ref) {
    const controlsRef = useRef<OrbitControlsImpl>(null)
    const focusAnimation = useRef<{
      fromCamera: THREE.Vector3
      toCamera: THREE.Vector3
      fromTarget: THREE.Vector3
      toTarget: THREE.Vector3
      elapsed: number
      duration: number
    } | null>(null)

    const changeZoom = (factor: number) => {
      const controls = controlsRef.current
      if (!controls) return
      const direction = controls.object.position.clone().sub(controls.target)
      direction.multiplyScalar(factor)
      direction.setLength(THREE.MathUtils.clamp(direction.length(), 9, 75))
      controls.object.position.copy(controls.target.clone().add(direction))
      controls.update()
    }
    useFrame((_, delta) => {
      const controls = controlsRef.current
      const animation = focusAnimation.current

      if (!controls || !animation) return

      animation.elapsed += delta

      const progress = Math.min(
        animation.elapsed / animation.duration,
        1
      )

      // Smooth ease-in/ease-out animation
      const easedProgress =
        progress * progress * (3 - 2 * progress)

      // Animate camera position
      controls.object.position.lerpVectors(
        animation.fromCamera,
        animation.toCamera,
        easedProgress
      )

      // Animate OrbitControls target
      controls.target.lerpVectors(
        animation.fromTarget,
        animation.toTarget,
        easedProgress
      )

      controls.update()

      if (progress >= 1) {
        focusAnimation.current = null
      }
    })

    useImperativeHandle(ref, () => ({
      zoomIn: () => changeZoom(0.82),
      zoomOut: () => changeZoom(1.22),
      resetView: () => {
        const controls = controlsRef.current
        if (!controls) return
        controls.target.copy(DEFAULT_TARGET)
        controls.object.position.copy(DEFAULT_CAMERA_POSITION)
        controls.object.lookAt(DEFAULT_TARGET)
        controls.update()
      },
      focusTheatre: (theatreId: string) => {
        const controls = controlsRef.current
        const position = positions[theatreId]

        if (!controls || !position) return

        const newTarget = new THREE.Vector3(
          position.x,
          0,
          position.z
        )

        // Preserve the current camera viewing angle and distance
        const cameraOffset = controls.object.position
          .clone()
          .sub(controls.target)

        const newCameraPosition = newTarget
          .clone()
          .add(cameraOffset)

        // Start a new camera animation
        focusAnimation.current = {
          fromCamera: controls.object.position.clone(),
          toCamera: newCameraPosition,

          fromTarget: controls.target.clone(),
          toTarget: newTarget,

          elapsed: 0,
          duration: 0.5,
        }
      },
    }))

    return (
      <>
        <color attach="background" args={['#080F1B']} />
        <fog attach="fog" args={['#080F1B', 65, 145]} />

        <ambientLight intensity={1.25} />
        <hemisphereLight args={['#B5EFFF', '#26364B', 1.45]} />
        <directionalLight
          position={[12, 28, 10]}
          intensity={2.6}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />

        <pointLight position={[-10, 12, -8]} color="#35DFF5"
          intensity={38} distance={55} decay={2} />
        <pointLight position={[12, 10, 10]} color="#F50070"
          intensity={24} distance={48} decay={2} />
        <pointLight position={[0, 15, 0]} color="#D8F7FF"
          intensity={22} distance={42} decay={2} />

        <Stars radius={100} depth={45} count={700} factor={2}
          saturation={0} fade speed={0.2} />

        <CityEnvironment />

        {theatres.map((theatre) => {
          const position = positions[theatre.id]
          if (!position) return null
          const selected = theatre.id === selectedTheatreId

          return (
            <group key={theatre.id} position={[position.x, position.y, position.z]}>
              <group rotation={[0, position.rotation, 0]}>
                <TheatreModel
                  theatre={theatre}
                  position={{ ...position, x: 0, z: 0, rotation: 0 }}
                  selected={selected}
                  onSelect={onSelectTheatre}
                />
              </group>
              <TheatreMarker theatre={theatre} selected={selected}
                onSelect={onSelectTheatre} />
            </group>
          )
        })}

        <OrbitControls
          ref={controlsRef}
          makeDefault
          target={[0, 0, 0]}
          enableDamping
          dampingFactor={0.08}
          enablePan
          enableRotate
          enableZoom
          minDistance={9}
          maxDistance={75}
          maxPolarAngle={Math.PI / 2.08}
          minPolarAngle={Math.PI / 5}
          mouseButtons={{
            LEFT: THREE.MOUSE.ROTATE,
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.PAN,
          }}
        />
      </>
    )
  }
)

const TheatreScene = forwardRef<TheatreSceneHandle, TheatreSceneProps>(
  function TheatreScene(props, ref) {
    return (
      <div className="absolute inset-0">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [18, 18, 22], fov: 42, near: 0.1, far: 220 }}
          gl={{
            antialias: true,
            alpha: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.3,
          }}
        >
          <SceneContent {...props} ref={ref} />
        </Canvas>
      </div>
    )
  }
)

export default TheatreScene
