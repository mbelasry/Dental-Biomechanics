import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from 'react';
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {
  BODYPARTS3D_GLB_PATH,
  BODYPARTS3D_METRICS,
  classifyBodyParts3DMeshName,
  type BodyParts3DStructureEntry,
} from '../../anatomy/bodyParts3dManifest';
import {
  createDentalMaterial,
  disposeMaterials,
  type DentalTissueType,
} from '../three/dentalMaterials';

useGLTF.setDecoderPath('/draco/');

type GltfExtendLoader = NonNullable<Parameters<typeof useGLTF>[3]>;
type DentalGltfLoader = Parameters<GltfExtendLoader>[0];

function configureHeroGltfLoader(loader: DentalGltfLoader): void {
  loader.setMeshoptDecoder(MeshoptDecoder);
}

const REST_CAMERA_POSITION: readonly [number, number, number] = [2.45, 1.3, 6.55];
const REST_TARGET: readonly [number, number, number] = [0, 0.08, 0];

const IDLE_YAW_RAD = THREE.MathUtils.degToRad(4); // ±4°
const IDLE_CYCLE_SECONDS = 22; // 18–28s slow cycle
const IDLE_DRIFT_Y = 0.024; // ≤ 0.025 world units (~3px)
const POINTER_TILT_RAD = THREE.MathUtils.degToRad(1.5); // ≤ 1.5° desktop pointer tilt
const RETURN_DURATION_MS = 600; // ~600ms smooth return after drag

function resolveHeroTissue(
  entry: BodyParts3DStructureEntry | undefined,
): { tissue: DentalTissueType; opacity: number } | null {
  if (!entry) return null;
  switch (entry.role) {
    case 'tooth':
      return { tissue: 'enamel', opacity: 1 };
    case 'upper_gum':
    case 'lower_gum':
      return { tissue: 'gingiva', opacity: 0.82 };
    case 'right_maxilla':
    case 'left_maxilla':
    case 'mandible':
      return { tissue: 'corticalBone', opacity: 0.36 };
  }
}

export interface HeroDentalSceneProps {
  prefersReducedMotion: boolean;
  isPaused: boolean;
  resetSignal: number;
  onReady: () => void;
  onOrbitChange?: (orbited: boolean) => void;
  onContextLost?: () => void;
}

interface HeroArchSpecimenProps {
  prefersReducedMotion: boolean;
  isPaused: boolean;
  resetSignal: number;
  isCoarsePointer: boolean;
  onReady: () => void;
  onOrbitChange?: (orbited: boolean) => void;
  onMotionStateChange: (active: boolean) => void;
}

function HeroArchSpecimen({
  prefersReducedMotion,
  isPaused,
  resetSignal,
  isCoarsePointer,
  onReady,
  onOrbitChange,
  onMotionStateChange,
}: HeroArchSpecimenProps) {
  const gltf = useGLTF(BODYPARTS3D_GLB_PATH, '/draco/', false, configureHeroGltfLoader);
  const { camera, gl, invalidate } = useThree();

  const groupRef = useRef<THREE.Group | null>(null);
  const controlsRef = useRef<ComponentRef<typeof OrbitControls> | null>(null);

  const readyNotifiedRef = useRef(false);
  const isDraggingRef = useRef(false);
  const isReturningRef = useRef(false);
  const returnElapsedRef = useRef(0);
  const returnStartCamPosRef = useRef(new THREE.Vector3(...REST_CAMERA_POSITION));
  const returnStartTargetRef = useRef(new THREE.Vector3(...REST_TARGET));
  const returnStartRotRef = useRef(new THREE.Euler(0, 0, 0));
  const returnStartPosYRef = useRef(0);

  const restCamVec = useMemo(() => new THREE.Vector3(...REST_CAMERA_POSITION), []);
  const restTargetVec = useMemo(() => new THREE.Vector3(...REST_TARGET), []);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });
  const idleTimeRef = useRef(0);
  const lastResetSignalRef = useRef(resetSignal);

  const { clonedScene, createdMaterials } = useMemo(() => {
    const root = gltf.scene.clone(true);
    root.updateMatrixWorld(true);
    const mats: THREE.MeshPhysicalMaterial[] = [];

    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const entry =
        classifyBodyParts3DMeshName(obj.name) ??
        (obj.parent ? classifyBodyParts3DMeshName(obj.parent.name) : undefined);

      const resolved = resolveHeroTissue(entry);
      if (!resolved) {
        obj.visible = false;
        return;
      }

      const mat = createDentalMaterial(resolved.tissue, {
        renderStyle: 'specimen',
        opacity: resolved.opacity,
      });
      mats.push(mat);
      obj.material = mat;
    });

    return { clonedScene: root, createdMaterials: mats };
  }, [gltf.scene]);

  useEffect(() => {
    return () => {
      disposeMaterials(createdMaterials);
    };
  }, [createdMaterials]);

  // Desktop-only subtle pointer tracking (disabled on coarse/touch pointers & reduced motion)
  useEffect(() => {
    if (isCoarsePointer || prefersReducedMotion) {
      pointerTargetRef.current = { x: 0, y: 0 };
      return;
    }

    const domEl = gl.domElement;
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = domEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTargetRef.current = {
        x: THREE.MathUtils.clamp(nx, -1, 1),
        y: THREE.MathUtils.clamp(ny, -1, 1),
      };
      invalidate();
    };

    const handlePointerLeave = () => {
      pointerTargetRef.current = { x: 0, y: 0 };
      invalidate();
    };

    domEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    domEl.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    return () => {
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [gl.domElement, invalidate, isCoarsePointer, prefersReducedMotion]);

  // Handle explicit reset button trigger
  useEffect(() => {
    if (lastResetSignalRef.current === resetSignal) return;
    lastResetSignalRef.current = resetSignal;

    const ctrl = controlsRef.current;
    if (prefersReducedMotion) {
      camera.position.copy(restCamVec);
      if (ctrl) {
        ctrl.target.copy(restTargetVec);
        ctrl.update();
      }
      if (groupRef.current) {
        groupRef.current.rotation.set(0, 0, 0);
        groupRef.current.position.y = 0;
      }
      isReturningRef.current = false;
      onOrbitChange?.(false);
      onMotionStateChange(false);
      invalidate();
      return;
    }

    returnStartCamPosRef.current.copy(camera.position);
    if (ctrl) {
      returnStartTargetRef.current.copy(ctrl.target);
    } else {
      returnStartTargetRef.current.copy(restTargetVec);
    }
    if (groupRef.current) {
      returnStartRotRef.current.copy(groupRef.current.rotation);
      returnStartPosYRef.current = groupRef.current.position.y;
    }
    returnElapsedRef.current = 0;
    isReturningRef.current = true;
    onMotionStateChange(true);
    invalidate();
  }, [
    camera,
    invalidate,
    onMotionStateChange,
    onOrbitChange,
    prefersReducedMotion,
    resetSignal,
    restCamVec,
    restTargetVec,
  ]);

  useFrame((_, rawDelta) => {
    if (!readyNotifiedRef.current) {
      readyNotifiedRef.current = true;
      onReady();
    }

    const delta = Math.min(rawDelta, 0.05);
    const group = groupRef.current;
    const ctrl = controlsRef.current;

    if (isReturningRef.current) {
      returnElapsedRef.current += delta * 1000;
      const tRaw = Math.min(1, returnElapsedRef.current / RETURN_DURATION_MS);
      // Cubic ease-out
      const ease = 1 - Math.pow(1 - tRaw, 3);

      camera.position.lerpVectors(returnStartCamPosRef.current, restCamVec, ease);
      if (ctrl) {
        ctrl.target.lerpVectors(returnStartTargetRef.current, restTargetVec, ease);
        ctrl.update();
      }

      if (group) {
        group.rotation.x = THREE.MathUtils.lerp(returnStartRotRef.current.x, 0, ease);
        group.rotation.y = THREE.MathUtils.lerp(returnStartRotRef.current.y, 0, ease);
        group.position.y = THREE.MathUtils.lerp(returnStartPosYRef.current, 0, ease);
      }

      if (tRaw >= 1) {
        camera.position.copy(restCamVec);
        if (ctrl) {
          ctrl.target.copy(restTargetVec);
          ctrl.update();
        }
        if (group) {
          group.rotation.set(0, 0, 0);
          group.position.y = 0;
        }
        isReturningRef.current = false;
        idleTimeRef.current = 0;
        onOrbitChange?.(false);
        onMotionStateChange(false);
      } else {
        invalidate();
      }
      return;
    }

    if (!group) return;

    if (isDraggingRef.current) {
      // Suspend idle motion during user drag; keep OrbitControls damping responsive
      invalidate();
      return;
    }

    if (prefersReducedMotion || isPaused) {
      return;
    }

    idleTimeRef.current += delta;
    const omegaYaw = (2 * Math.PI) / IDLE_CYCLE_SECONDS;
    const yawAngle = IDLE_YAW_RAD * Math.sin(idleTimeRef.current * omegaYaw);
    const driftY = IDLE_DRIFT_Y * Math.sin(idleTimeRef.current * ((2 * Math.PI) / 14));

    const pointerDamp = 1 - Math.exp(-6 * delta);
    pointerCurrentRef.current.x = THREE.MathUtils.lerp(
      pointerCurrentRef.current.x,
      pointerTargetRef.current.x,
      pointerDamp,
    );
    pointerCurrentRef.current.y = THREE.MathUtils.lerp(
      pointerCurrentRef.current.y,
      pointerTargetRef.current.y,
      pointerDamp,
    );

    const pointerTiltY = isCoarsePointer ? 0 : pointerCurrentRef.current.x * POINTER_TILT_RAD;
    const pointerTiltX = isCoarsePointer ? 0 : -pointerCurrentRef.current.y * (POINTER_TILT_RAD * 0.7);

    group.rotation.y = yawAngle + pointerTiltY;
    group.rotation.x = pointerTiltX;
    group.position.y = driftY;
  });

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[...REST_TARGET]}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.68}
        onStart={() => {
          isDraggingRef.current = true;
          isReturningRef.current = false;
          onOrbitChange?.(true);
          onMotionStateChange(true);
        }}
        onEnd={() => {
          isDraggingRef.current = false;
          const ctrl = controlsRef.current;
          returnStartCamPosRef.current.copy(camera.position);
          if (ctrl) {
            returnStartTargetRef.current.copy(ctrl.target);
          } else {
            returnStartTargetRef.current.copy(restTargetVec);
          }
          if (groupRef.current) {
            returnStartRotRef.current.copy(groupRef.current.rotation);
            returnStartPosYRef.current = groupRef.current.position.y;
          }
          returnElapsedRef.current = 0;
          isReturningRef.current = true;
          onMotionStateChange(true);
          invalidate();
        }}
      />

      <group ref={groupRef}>
        <group
          position={BODYPARTS3D_METRICS.originOffset}
          rotation={BODYPARTS3D_METRICS.alignRotation}
          scale={BODYPARTS3D_METRICS.worldScale}
        >
          <primitive object={clonedScene} />
        </group>
      </group>
    </>
  );
}

export default function HeroDentalScene({
  prefersReducedMotion,
  isPaused,
  resetSignal,
  onReady,
  onOrbitChange,
  onContextLost,
}: HeroDentalSceneProps) {
  const [activeInteraction, setActiveInteraction] = useState(false);
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);

  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const contextLostHandlerRef = useRef<((e: Event) => void) | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(pointer: coarse)');
    setIsCoarsePointer(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsCoarsePointer(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    return () => {
      if (canvasElRef.current && contextLostHandlerRef.current) {
        canvasElRef.current.removeEventListener(
          'webglcontextlost',
          contextLostHandlerRef.current,
        );
      }
    };
  }, []);

  const frameloopMode: 'always' | 'demand' =
    activeInteraction || (!isPaused && !prefersReducedMotion) ? 'always' : 'demand';

  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={frameloopMode}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
      camera={{
        fov: 34,
        near: 0.1,
        far: 100,
        position: [...REST_CAMERA_POSITION],
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.04;

        const domEl = gl.domElement;
        if (canvasElRef.current && contextLostHandlerRef.current) {
          canvasElRef.current.removeEventListener(
            'webglcontextlost',
            contextLostHandlerRef.current,
          );
        }
        const handleLost = (e: Event) => {
          e.preventDefault();
          onContextLost?.();
        };
        canvasElRef.current = domEl;
        contextLostHandlerRef.current = handleLost;
        domEl.addEventListener('webglcontextlost', handleLost, false);
      }}
    >
      <color attach="background" args={['#F3F0E8']} />

      {/* Warm Porcelain Procedural Studio IBL */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#FFF7EA"
          position={[4, 5, 5]}
          scale={[7, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#F3F0E8"
          position={[-5, 3, 4]}
          scale={[6, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#FAF8F4"
          position={[0, 7, 0]}
          scale={[9, 7, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={0.7}
          color="#E5DDD0"
          position={[0, -5, 2]}
          scale={[7, 7, 1]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={0.42} color="#FAF8F4" />
      <directionalLight position={[4.5, 6.5, 6]} intensity={1.25} color="#FFF8EE" />
      <directionalLight position={[-5, 2.5, -3.5]} intensity={0.65} color="#EAE4D8" />
      <hemisphereLight args={['#FAF8F4', '#D8CFC0', 0.45]} />

      <ContactShadows
        position={[0, BODYPARTS3D_METRICS.archBounds.min[1] - 0.22, 0]}
        opacity={0.28}
        scale={7.2}
        blur={2.6}
        far={4.4}
        resolution={256}
        frames={1}
        color="#202A35"
      />

      <HeroArchSpecimen
        prefersReducedMotion={prefersReducedMotion}
        isPaused={isPaused}
        resetSignal={resetSignal}
        isCoarsePointer={isCoarsePointer}
        onReady={onReady}
        onOrbitChange={onOrbitChange}
        onMotionStateChange={setActiveInteraction}
      />
    </Canvas>
  );
}
