
import { useMemo } from 'react'
import * as THREE from 'three'

function createCurvedWallGeometry() {
  const geometry = new THREE.BufferGeometry()

  const radius = 12
  const height = 8
  const segments = 96

  const positions: number[] = []
  const indices: number[] = []

  // Generate one continuous curved wall surface.
  for (let i = 0; i <= segments; i++) {
    const angle = Math.PI + (Math.PI * i) / segments

    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius

    // Bottom vertex
    positions.push(x, 0, z)

    // Top vertex
    positions.push(x, height, z)
  }

  // Connect all vertices into one continuous surface.
  for (let i = 0; i < segments; i++) {
    const bottomLeft = i * 2
    const topLeft = bottomLeft + 1
    const bottomRight = bottomLeft + 2
    const topRight = bottomLeft + 3

    indices.push(
      bottomLeft,
      bottomRight,
      topLeft,

      bottomRight,
      topRight,
      topLeft
    )
  }

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  )

  geometry.setIndex(indices)
  geometry.computeVertexNormals()

  return geometry
}

export default function CinemaArchitecture() {
  const wallGeometry = useMemo(
    () => createCurvedWallGeometry(),
    []
  )

  return (
    <group>
      {/* Main polished cinema floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.08, 0]}
        receiveShadow
      >
        <circleGeometry args={[19, 128, 0, Math.PI]} />
        <meshStandardMaterial
          color="#302832"
          metalness={0.55}
          roughness={0.32}
        />
      </mesh>

      {/* Illuminated floor installation */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.045, -0.2]}
      >
        <ringGeometry args={[5.7, 5.85, 64, 1, 0, Math.PI]} />
        <meshStandardMaterial
          color="#a82a50"
          emissive="#9b2048"
          emissiveIntensity={1.2}
          metalness={0.4}
          roughness={0.3}
        />
      </mesh>

      {/* ONE continuous curved rear wall */}
      <mesh
        geometry={wallGeometry}
        position={[0, 0, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color="#352431"
          metalness={0.55}
          roughness={0.48}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Continuous curved wall accent at the bottom */}
      <mesh
        position={[0, 0.08, 0]}
      >
        {/* <tubeGeometry
          args={[
            new THREE.CatmullRomCurve3(
              Array.from({ length: 65 }, (_, i) => {
                const angle = Math.PI + (Math.PI * i) / 64

                return new THREE.Vector3(
                  Math.cos(angle) * 11,
                  0.08,
                  Math.sin(angle) * 11
                )
              }),
              false,
              'catmullrom',
              64
            ),
            64,
            0.045,
            8,
            false
          ]}
        /> */}
        <meshStandardMaterial
          color="#d52c64"
          emissive="#d52c64"
          emissiveIntensity={1.5}
        />
      </mesh>

      {/* Elevated curved ceiling ring */}
      <mesh
        position={[0, 7.2, -3]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[12, 0.09, 12, 100, Math.PI]} />
        <meshStandardMaterial
          color="#d65c88"
          emissive="#a82a50"
          emissiveIntensity={1.1}
          metalness={0.65}
          roughness={0.3}
        />
      </mesh>

      {/* ===================================== */}
      {/* NEW CHANDELIER / HALO LIGHT INSTALLATION */}
      {/* ===================================== */}

      {/* Suspension rods */}
      {[
        [-0.9, 0],
        [0.9, 0],
        [0, -0.9],
        [0, 0.9],
      ].map(([x, z], index) => (
        <mesh
          key={`suspension-${index}`}
          position={[x, 5.75, -3 + z]}
        >
          <cylinderGeometry args={[0.018, 0.018, 0.9, 8]} />
          <meshStandardMaterial
            color="#d9b6c6"
            metalness={0.9}
            roughness={0.25}
          />
        </mesh>
      ))}

      {/* Outer illuminated halo */}
      <mesh position={[0, 5.05, -3]}>
        <torusGeometry args={[1.85, 0.045, 16, 96]} />
        <meshStandardMaterial
          color="#ff7a9b"
          emissive="#ff315f"
          emissiveIntensity={3}
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>

      {/* Middle halo */}
      <mesh position={[0, 5.05, -3]}>
        <torusGeometry args={[1.48, 0.025, 12, 96]} />
        <meshStandardMaterial
          color="#e9b5d1"
          emissive="#d65caa"
          emissiveIntensity={2}
          metalness={0.65}
          roughness={0.2}
        />
      </mesh>

      {/* Inner halo */}
      <mesh position={[0, 5.05, -3]}>
        <torusGeometry args={[1.08, 0.018, 12, 96]} />
        <meshStandardMaterial
          color="#fff0f5"
          emissive="#ffb4d0"
          emissiveIntensity={1.8}
          metalness={0.6}
          roughness={0.2}
        />
      </mesh>

      {/* Small central illuminated detail */}
      <mesh position={[0, 5.05, -3]}>
        <sphereGeometry args={[0.11, 24, 24]} />
        <meshStandardMaterial
          color="#fff0f5"
          emissive="#ffb4d0"
          emissiveIntensity={2.5}
        />
      </mesh>

      {/* Balanced environment lighting */}
      <ambientLight intensity={1.1} />

      <hemisphereLight
        args={['#f3d9e8', '#29202b', 1.8]}
      />

      {/* Main warm overhead spotlight */}
      <spotLight
        position={[0, 11, 8]}
        angle={0.85}
        penumbra={0.65}
        intensity={100}
        distance={35}
        decay={1.5}
        color="#ffe3d1"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      {/* Left pink architectural spotlight */}
      <spotLight
        position={[-9, 8, 3]}
        angle={0.75}
        penumbra={0.8}
        intensity={65}
        distance={28}
        color="#ff4f91"
      />

      {/* Right violet architectural spotlight */}
      <spotLight
        position={[9, 8, 3]}
        angle={0.75}
        penumbra={0.8}
        intensity={65}
        distance={28}
        color="#a78bfa"
      />

      {/* Front fill light */}
      <spotLight
        position={[0, 7, 12]}
        angle={0.9}
        penumbra={1}
        intensity={75}
        distance={30}
        color="#ffffff"
      />

      {/* Pink background illumination */}
      <pointLight
        position={[0, 4, -7]}
        intensity={35}
        distance={22}
        color="#ff3d78"
        decay={1.5}
      />

      <pointLight
        position={[-7, 3, -4]}
        intensity={18}
        distance={12}
        color="#ff668f"
      />

      <pointLight
        position={[7, 3, -4]}
        intensity={18}
        distance={12}
        color="#9d8bff"
      />

      {/* Chandelier illumination */}
      <pointLight
        position={[0, 5, -3]}
        color="#ffd4bc"
        intensity={16}
        distance={18}
      />

      {/* Cinematic atmosphere */}
      <fog attach="fog" args={['#100e15', 24, 48]} />
    </group>
  )
}
