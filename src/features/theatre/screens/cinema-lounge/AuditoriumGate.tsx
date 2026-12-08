
import { useState } from 'react'
import { Text } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'

import type { Auditorium } from './types'

interface Props {
  auditorium: Auditorium
  position: [number, number, number]
  rotation: number
  selected: boolean
  onSelect: (auditorium: Auditorium) => void
}

export default function AuditoriumGate({
  auditorium,
  position,
  rotation,
  selected,
  onSelect,
}: Props) {
  const [hovered, setHovered] = useState(false)

  const active = hovered || selected

  const format = `${auditorium.name} ${auditorium.projection} ${auditorium.soundSystem}`.toLowerCase()

  const accent =
    format.includes('vip')
      ? '#ffc58c'
      : format.includes('dolby')
        ? '#d4a5ff'
        : format.includes('4k')
          ? '#ffcf91'
          : '#ff6eae'

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    onSelect(auditorium)
  }

  const frameIntensity = active ? 3.2 : 1.8

  return (
    <group
      position={position}
      rotation={[0, rotation, 0]}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = 'auto'
      }}
      onClick={handleClick}
    >
      {/* Main architectural backing */}
      <mesh
        position={[0, 2.35, -0.18]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[3.35, 4.85, 0.5]} />
        <meshStandardMaterial
          color="#30232d"
          metalness={0.78}
          roughness={0.36}
        />
      </mesh>

      {/* Inner recessed doorway */}
      <mesh position={[0, 2.15, 0.1]}>
        <boxGeometry args={[2.75, 4.15, 0.12]} />
        <meshStandardMaterial
          color="#130f16"
          metalness={0.55}
          roughness={0.48}
        />
      </mesh>

      {/* Outer metallic frame - left */}
      <mesh position={[-1.52, 2.35, 0.24]}>
        <boxGeometry args={[0.14, 4.75, 0.2]} />
        <meshStandardMaterial
          color="#b38a9e"
          metalness={0.9}
          roughness={0.22}
        />
      </mesh>

      {/* Outer metallic frame - right */}
      <mesh position={[1.52, 2.35, 0.24]}>
        <boxGeometry args={[0.14, 4.75, 0.2]} />
        <meshStandardMaterial
          color="#b38a9e"
          metalness={0.9}
          roughness={0.22}
        />
      </mesh>

      {/* Outer top frame */}
      <mesh position={[0, 4.72, 0.24]}>
        <boxGeometry args={[3.18, 0.14, 0.2]} />
        <meshStandardMaterial
          color="#b38a9e"
          metalness={0.9}
          roughness={0.22}
        />
      </mesh>

      {/* Inner illuminated frame - left */}
      <mesh position={[-1.35, 2.3, 0.38]}>
        <boxGeometry args={[0.045, 4.35, 0.055]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={frameIntensity}
        />
      </mesh>

      {/* Inner illuminated frame - right */}
      <mesh position={[1.35, 2.3, 0.38]}>
        <boxGeometry args={[0.045, 4.35, 0.055]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={frameIntensity}
        />
      </mesh>

      {/* Inner top illuminated frame */}
      <mesh position={[0, 4.48, 0.38]}>
        <boxGeometry args={[2.75, 0.045, 0.055]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={frameIntensity}
        />
      </mesh>

      {/* Door outer frame */}
      <mesh position={[0, 2.05, 0.3]}>
        <boxGeometry args={[2.48, 3.65, 0.12]} />
        <meshStandardMaterial
          color="#392b38"
          metalness={0.8}
          roughness={0.3}
        />
      </mesh>

      {/* Left door leaf */}
      <mesh
        position={[-0.57, 2.05, 0.4]}
        castShadow
      >
        <boxGeometry args={[1.1, 3.42, 0.14]} />
        <meshStandardMaterial
          color="#38242e"
          metalness={0.72}
          roughness={0.3}
          emissive="#270f1e"
          emissiveIntensity={active ? 0.5 : 0.22}
        />
      </mesh>

      {/* Right door leaf */}
      <mesh
        position={[0.57, 2.05, 0.4]}
        castShadow
      >
        <boxGeometry args={[1.1, 3.42, 0.14]} />
        <meshStandardMaterial
          color="#38242e"
          metalness={0.72}
          roughness={0.3}
          emissive="#270f1e"
          emissiveIntensity={active ? 0.5 : 0.22}
        />
      </mesh>

      {/* Door inset panels */}
      {[-0.57, 0.57].map((x) => (
        <mesh
          key={`door-panel-${x}`}
          position={[x, 2.12, 0.49]}
        >
          <boxGeometry args={[0.88, 3.05, 0.035]} />
          <meshStandardMaterial
            color="#261b27"
            metalness={0.6}
            roughness={0.4}
          />
        </mesh>
      ))}

      {/* Central door seam */}
      <mesh position={[0, 2.05, 0.51]}>
        <boxGeometry args={[0.025, 3.35, 0.035]} />
        <meshStandardMaterial
          color="#b58a9d"
          metalness={0.9}
        />
      </mesh>

      {/* Decorative door handles */}
      {[-0.28, 0.28].map((x) => (
        <group key={`handle-${x}`}>
          <mesh position={[x, 2.1, 0.57]}>
            <boxGeometry args={[0.055, 1.45, 0.08]} />
            <meshStandardMaterial
              color="#d9b6c5"
              metalness={1}
              roughness={0.16}
            />
          </mesh>

          <mesh position={[x, 2.1, 0.62]}>
            <boxGeometry args={[0.11, 0.055, 0.04]} />
            <meshStandardMaterial
              color="#f3dce7"
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      {/* Format signage panel */}
      <mesh position={[0, 4.05, 0.48]}>
        <boxGeometry args={[2.35, 0.52, 0.18]} />
        <meshStandardMaterial
          color="#171219"
          metalness={0.75}
          roughness={0.28}
        />
      </mesh>

      {/* Signage border */}
      {/* <mesh position={[0, 4.05, 0.59]}>
        <boxGeometry args={[2.28, 0.025, 0.025]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={1.4}
        />
      </mesh> */}

      <Text
        position={[0, 4.05, 0.61]}
        fontSize={0.23}
        maxWidth={2.1}
        color="#ffe8f0"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.008}
        outlineColor="#301421"
      >
        {auditorium.projection.toUpperCase()}
      </Text>

      {/* Auditorium title */}
      <Text
        position={[0, 5.15, 0.2]}
        fontSize={0.43}
        color={active ? '#ff9ec8' : '#f7dce9'}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.012}
        outlineColor="#351628"
      >
        {auditorium.name.toUpperCase()}
      </Text>

      {/* Bottom door threshold */}
      <mesh position={[0, 0.27, 0.5]}>
        <boxGeometry args={[2.55, 0.12, 0.3]} />
        <meshStandardMaterial
          color="#a88b9a"
          metalness={0.9}
          roughness={0.25}
        />
      </mesh>

      {/* Illuminated threshold strip */}
      {/* <mesh position={[0, 0.34, 0.66]}>
        <boxGeometry args={[2.3, 0.025, 0.035]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={2}
        />
      </mesh> */}

      {/* Entrance accent lights */}
      <pointLight
        position={[0, 0.5, 1.2]}
        color={accent}
        intensity={active ? 10 : 5}
        distance={7}
      />

      {/* <pointLight
        position={[0, 0.4, 1]}
        color={accent}
        intensity={3}
        distance={5}
      /> */}
    </group>
  )
}
