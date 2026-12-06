import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'

import CinemaArchitecture from './CinemaArchitecture'
import AuditoriumGate from './AuditoriumGate'
import type { Auditorium } from './types'

interface Props {
  auditoriums: Auditorium[]
  selectedId: string | null
  onSelect: (auditorium: Auditorium) => void
}

function CameraFocus({
  selectedId,
  auditoriums,
}: {
  selectedId: string | null
  auditoriums: Auditorium[]
}) {
  const { camera } = useThree()
  const controls = useRef<OrbitControlsImpl>(null)

  const desiredPosition = useRef(new THREE.Vector3(0, 6.5, 17))
  const desiredTarget = useRef(new THREE.Vector3(0, 2, -2))

  useEffect(() => {
    if (!selectedId) {
      desiredPosition.current.set(0, 6.5, 17)
      desiredTarget.current.set(0, 2, -2)
      return
    }

    const index = auditoriums.findIndex((item) => item.id === selectedId)
    if (index < 0) return

    const spacing = 3.5
    const center = (auditoriums.length - 1) / 2
    const x = (index - center) * spacing

    desiredPosition.current.set(x * 0.55, 4.5, 10)
    desiredTarget.current.set(x, 2.2, -1.5)
  }, [selectedId, auditoriums])

  useFrame(() => {
    camera.position.lerp(desiredPosition.current, 0.035)

    if (controls.current) {
      controls.current.target.lerp(desiredTarget.current, 0.035)
      controls.current.update()
    }
  })

  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
      enableDamping
      dampingFactor={0.06}
      minDistance={8}
      maxDistance={25}
      maxPolarAngle={Math.PI / 2.05}
      minPolarAngle={Math.PI / 3.8}
    />
  )
}

export default function AuditoriumScene({
  auditoriums,
  selectedId,
  onSelect,
}: Props) {
  const count = auditoriums.length
  const center = (count - 1) / 2

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{
        position: [0, 6.5, 17],
        fov: 43,
        near: 0.1,
        far: 100,
      }}
      gl={{ antialias: true, alpha: false }}
    >
      <color attach="background" args={['#100e15']} />

      <CameraFocus
        selectedId={selectedId}
        auditoriums={auditoriums}
      />

      <CinemaArchitecture />

      {auditoriums.map((auditorium, index) => {
        const offset = index - center
        const x = offset * 3.5
        const z = -2.5 - Math.abs(offset) * 0.8
        const rotation = -offset * 0.13

        return (
          <AuditoriumGate
            key={auditorium.id}
            auditorium={auditorium}
            position={[x, 0, z]}
            rotation={rotation}
            selected={selectedId === auditorium.id}
            onSelect={onSelect}
          />
        )
      })}

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.1, 0]}
        receiveShadow
      >
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial
          color="#100e15"
          roughness={0.55}
          metalness={0.3}
        />
      </mesh>
    </Canvas>
  )
}