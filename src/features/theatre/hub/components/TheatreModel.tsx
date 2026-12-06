import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { Theatre, TheatreScenePosition } from '../types'

interface TheatreModelProps {
  theatre: Theatre
  position: TheatreScenePosition
  selected: boolean
  onSelect: (theatre: Theatre) => void
}

const STATUS_COLORS = {
  approved: '#00D6A0',
  pending: '#FFB020',
  rejected: '#FF315B',
}

function CinemaArchitecture({ variation }: { variation: number }) {
  const glass = '#245365'
  const dark = '#182A3D'
  const accent = '#F50046'
  const cyan = '#21D9E8'

  return (
    <group>
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.8, 1.7, 2.8]} />
        <meshStandardMaterial color={dark} roughness={0.62} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.9, 1.415]}>
        <boxGeometry args={[3.25, 1.25, 0.035]} />
        <meshStandardMaterial color={glass} metalness={0.4} roughness={0.18}
          emissive={cyan} emissiveIntensity={0.22} transparent opacity={0.88} />
      </mesh>
      <mesh position={[0, 1.78, 0]} castShadow>
        <boxGeometry args={[4, 0.16, 3]} />
        <meshStandardMaterial color="#354D63" metalness={0.42} roughness={0.36} />
      </mesh>
      <mesh position={[0, 1.62, 1.48]}>
        <boxGeometry args={[2.2, 0.16, 0.08]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2} />
      </mesh>
      <mesh position={[0, 0.55, 1.445]}>
        <boxGeometry args={[0.8, 1.05, 0.06]} />
        <meshStandardMaterial color="#0B1928" metalness={0.55} roughness={0.22} />
      </mesh>
      {[-1.25, -0.78, 0.78, 1.25].map((x) => (
        <mesh key={x} position={[x, 0.95, 1.45]}>
          <boxGeometry args={[0.28, 0.8, 0.045]} />
          <meshStandardMaterial color="#62E9F2" emissive="#1BAFC4"
            emissiveIntensity={0.65} transparent opacity={0.86} />
        </mesh>
      ))}
      {variation === 0 && <group>
        <mesh position={[0, 2.25, 0]} castShadow>
          <boxGeometry args={[2.7, 0.75, 2.2]} />
          <meshStandardMaterial color="#315D70" metalness={0.48} roughness={0.22} />
        </mesh>
        <mesh position={[0, 2.65, 0]}>
          <boxGeometry args={[2.4, 0.05, 1.9]} />
          <meshStandardMaterial color={cyan} emissive={cyan} emissiveIntensity={1.1} />
        </mesh>
      </group>}
      {variation === 1 && <group>
        <mesh position={[-1.25, 2.2, 0]} castShadow>
          <boxGeometry args={[1.1, 0.85, 2.6]} />
          <meshStandardMaterial color="#286879" metalness={0.52} roughness={0.22} />
        </mesh>
        <mesh position={[1.1, 2.05, 0]}>
          <boxGeometry args={[1.2, 0.5, 2.4]} />
          <meshStandardMaterial color="#354E65" />
        </mesh>
      </group>}
      {variation === 2 && <group>
        <mesh position={[0, 2.3, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
          <cylinderGeometry args={[1.25, 1.25, 0.55, 4]} />
          <meshStandardMaterial color="#315F70" metalness={0.42} roughness={0.28} />
        </mesh>
        <mesh position={[0, 2.62, 0]}>
          <cylinderGeometry args={[0.8, 0.8, 0.06, 4]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.1} />
        </mesh>
      </group>}
      {variation === 3 && <group>
        {[-1.1, 0, 1.1].map((x) => <mesh key={x} position={[x, 2.25, 0]} castShadow>
          <boxGeometry args={[0.75, 0.9, 2.3]} />
          <meshStandardMaterial color="#356B80" metalness={0.48} roughness={0.26} />
        </mesh>)}
      </group>}
      {variation === 4 && <group>
        <mesh position={[0, 2.15, 0]} castShadow>
          <coneGeometry args={[1.7, 0.85, 4]} />
          <meshStandardMaterial color="#354E65" metalness={0.45} roughness={0.3} />
        </mesh>
        <mesh position={[0, 2.58, 0]}>
          <sphereGeometry args={[0.18, 12, 12]} />
          <meshStandardMaterial color={cyan} emissive={cyan} emissiveIntensity={2} />
        </mesh>
      </group>}
    </group>
  )
}

export default function TheatreModel({ theatre, position, selected, onSelect }: TheatreModelProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const statusColor = STATUS_COLORS[theatre.approval_status]

  useFrame((state, delta) => {
    const group = groupRef.current
    if (!group) return

    const active = hovered || selected
    const targetScale = active ? 1.12 : 1
    const floatAmount = hovered ? 0.16 : selected ? 0.045 : 0
    const floatSpeed = hovered ? 2.2 : 1.15
    const targetY = position.y + (active ? 0.12 : 0) +
      Math.sin(state.clock.elapsedTime * floatSpeed) * floatAmount

    group.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      1 - Math.exp(-delta * 9)
    )
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 7, delta)
  })

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    setHovered(true)
    document.body.style.cursor = 'pointer'
  }

  const handlePointerOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    setHovered(false)
    document.body.style.cursor = 'auto'
  }

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    onSelect(theatre)
  }

  return (
    <group ref={groupRef}
      position={[position.x, position.y, position.z]}
      rotation={[0, position.rotation, 0]}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.25, 64]} />
        <meshBasicMaterial color={statusColor} transparent
          opacity={hovered ? 0.2 : selected ? 0.14 : 0.055}
          depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[5.1, 0.16, 4.1]} />
        <meshStandardMaterial color="#1B2B3E" emissive={statusColor}
          emissiveIntensity={selected ? 0.48 : hovered ? 0.42 : 0.1}
          metalness={0.35} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.17, 0]}>
        <boxGeometry args={[5.15, 0.035, 4.15]} />
        <meshBasicMaterial color={statusColor} transparent
          opacity={selected || hovered ? 0.95 : 0.38} />
      </mesh>

      <CinemaArchitecture variation={position.variation} />

      <pointLight position={[0, 3.2, 2.8]} color="#75EFFF"
        intensity={hovered ? 8 : 4.5} distance={10} decay={2} />
      <pointLight position={[0, 1.2, -2.1]} color={statusColor}
        intensity={hovered || selected ? 5 : 2} distance={7} decay={2} />

      {(selected || hovered) && <mesh position={[0, 0.205, 0]}
        rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.45, 2.62, 64]} />
        <meshBasicMaterial color={statusColor} transparent
          opacity={selected ? 0.95 : 0.8} side={THREE.DoubleSide} />
      </mesh>}
    </group>
  )
}
