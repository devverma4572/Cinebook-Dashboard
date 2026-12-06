export default function CinemaArchitecture() {
  const radius = 11
  const segments = 32

  return (
    <group>
      {/* Polished central floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.08, 0]}
        receiveShadow
      >
        <circleGeometry args={[12, 64, 0, Math.PI]} />
        <meshStandardMaterial
          color="#17151c"
          metalness={0.65}
          roughness={0.24}
        />
      </mesh>

      {/* Circular floor installation */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.045, -0.2]}
      >
        <ringGeometry args={[5.7, 5.85, 64, 1, 0, Math.PI]} />
        <meshStandardMaterial
          color="#a82a50"
          emissive="#9b2048"
          emissiveIntensity={0.9}
        />
      </mesh>

      {/* Curved rear wall */}
      {Array.from({ length: segments + 1 }, (_, index) => {
        const angle = Math.PI + (Math.PI * index) / segments
        const x = Math.cos(angle) * radius
        const z = Math.sin(angle) * radius

        return (
          <group
            key={index}
            position={[x, 2.6, z]}
            rotation={[0, -angle + Math.PI / 2, 0]}
          >
            <mesh>
              <boxGeometry args={[1.15, 5.2, 0.55]} />
              <meshStandardMaterial
                color={index % 2 === 0 ? '#24212a' : '#19171f'}
                metalness={0.7}
                roughness={0.42}
              />
            </mesh>

            {/* Vertical decorative LED */}
            <mesh position={[0.48, 0, 0.3]}>
              <boxGeometry args={[0.035, 4.5, 0.04]} />
              <meshStandardMaterial
                color="#a52a50"
                emissive="#d52a60"
                emissiveIntensity={0.8}
              />
            </mesh>
          </group>
        )
      })}

      {/* Curved upper ceiling ring */}
      <mesh
        position={[0, 5.35, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[radius, 0.16, 12, 80, Math.PI]} />
        <meshStandardMaterial
          color="#40313b"
          metalness={0.85}
          roughness={0.25}
          emissive="#4a1730"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Ceiling decorative installation */}
      <mesh position={[0, 5.05, -3]}>
        <cylinderGeometry args={[1.7, 2.5, 0.18, 48]} />
        <meshStandardMaterial
          color="#302633"
          metalness={0.9}
          roughness={0.25}
        />
      </mesh>

      <mesh position={[0, 4.92, -3]}>
        <torusGeometry args={[1.85, 0.045, 12, 64]} />
        <meshStandardMaterial
          color="#ff7a9b"
          emissive="#ff315f"
          emissiveIntensity={2}
        />
      </mesh>

      {/* Central chandelier */}
      <mesh position={[0, 4.35, -3]}>
        <cylinderGeometry args={[0.08, 0.08, 1.1, 12]} />
        <meshStandardMaterial color="#d4b6a2" metalness={0.9} />
      </mesh>

      <pointLight
        position={[0, 4.3, -3]}
        color="#ffd4bc"
        intensity={16}
        distance={18}
      />

      {/* Ambient lighting */}
      <ambientLight intensity={0.65} />
      <hemisphereLight
        args={['#c5b3ca', '#100e15', 1.2]}
      />

      <spotLight
        position={[0, 9, 7]}
        angle={0.65}
        penumbra={0.8}
        intensity={45}
        color="#ffe1d3"
        castShadow
      />

      <fog attach="fog" args={['#100e15', 16, 38]} />
    </group>
  )
}