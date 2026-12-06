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
  const accent = active ? '#ff315f' : '#8d2344'

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    onSelect(auditorium)
  }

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
      {/* Outer architectural frame */}
      <mesh position={[0, 2.15, 0]}>
        <boxGeometry args={[3.2, 4.3, 0.55]} />
        <meshStandardMaterial
          color="#29252d"
          metalness={0.8}
          roughness={0.3}
        />
      </mesh>

      {/* Recessed entrance */}
      <mesh position={[0, 1.85, 0.31]}>
        <boxGeometry args={[2.55, 3.55, 0.08]} />
        <meshStandardMaterial
          color="#07070b"
          roughness={0.85}
        />
      </mesh>

      {/* Inner doorway */}
      <mesh position={[0, 1.8, 0.38]}>
        <boxGeometry args={[2.15, 3.3, 0.08]} />
        <meshStandardMaterial
          color="#120d18"
          emissive="#250d20"
          emissiveIntensity={active ? 0.8 : 0.25}
        />
      </mesh>

      {/* Left and right frame LEDs */}
      {[-1.43, 1.43].map((x) => (
        <mesh key={x} position={[x, 2.15, 0.34]}>
          <boxGeometry args={[0.045, 4.15, 0.08]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={active ? 2.8 : 0.8}
          />
        </mesh>
      ))}

      {/* Top LED strip */}
      <mesh position={[0, 4.28, 0.35]}>
        <boxGeometry args={[2.95, 0.055, 0.08]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={active ? 3 : 1}
        />
      </mesh>

      {/* Auditorium number */}
      <Text
        position={[0, 4.75, 0.15]}
        fontSize={0.38}
        color={active ? '#ff6686' : '#f0dce4'}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#3b1223"
      >
        {auditorium.name.toUpperCase()}
      </Text>

      {/* Format signage */}
      <mesh position={[0, 0.38, 0.48]}>
        <boxGeometry args={[2.05, 0.48, 0.1]} />
        <meshStandardMaterial
          color="#17141c"
          metalness={0.5}
          roughness={0.45}
        />
      </mesh>

      <Text
        position={[0, 0.38, 0.55]}
        fontSize={0.16}
        color="#f5c9d8"
        maxWidth={1.9}
        anchorX="center"
        anchorY="middle"
      >
        {auditorium.projection.toUpperCase()}
      </Text>

      {/* Side wall panels */}
      {[-1.75, 1.75].map((x) => (
        <mesh key={`side-${x}`} position={[x, 2.1, -0.12]}>
          <boxGeometry args={[0.32, 4.2, 0.8]} />
          <meshStandardMaterial
            color="#17151c"
            metalness={0.7}
            roughness={0.4}
          />
        </mesh>
      ))}

      <pointLight
        position={[0, 3.6, 1.1]}
        color="#ff4775"
        intensity={active ? 5 : 1.5}
        distance={5}
      />
    </group>
  )
}