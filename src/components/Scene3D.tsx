import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw, Sun, Moon } from 'lucide-react';
import type { AppMode, MaterialItem } from '../data/catalog';
import { COMPANY_INFO } from '../data/catalog';
import {
  createContactShadowTexture,
  createOakFloorTexture,
  createSurfaceTextureSet,
  type ProceduralTextureSet,
} from '../lib/textures';

interface Scene3DProps {
  mode: AppMode;
  materials: MaterialItem[];
  selectedMaterial: MaterialItem;
  onSelectMaterial: (material: MaterialItem) => void;
}

type LightingMood = 'day' | 'evening';
type CameraPreset = 'overview' | 'detail' | 'top';

// Module-level reusable math helpers (zero GC inside animation loop)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _bgDayRenovation = new THREE.Color('#eae8e3');
const _bgEveRenovation = new THREE.Color('#1f2228');
const _bgDayConstruction = new THREE.Color('#e4e8ec');
const _bgEveConstruction = new THREE.Color('#1a222c');
const _curBg = new THREE.Color('#eae8e3');

const CAMERA_PRESETS: Record<
  AppMode,
  Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }>
> = {
  renovation: {
    overview: { pos: [4.7, 3.1, 5.2], target: [0.0, 1.35, -0.15] },
    detail: { pos: [1.95, 1.85, 2.75], target: [-0.25, 1.5, -0.85] },
    top: { pos: [3.2, 6.2, 3.4], target: [0.0, 1.0, -0.1] },
  },
  construction: {
    overview: { pos: [6.4, 3.3, 6.2], target: [0.0, 1.15, 0.0] },
    detail: { pos: [3.2, 2.0, 3.7], target: [-0.35, 1.45, 0.35] },
    top: { pos: [4.5, 6.8, 4.8], target: [0.0, 0.9, 0.0] },
  },
};

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const Scene3D: React.FC<Scene3DProps> = ({
  mode,
  materials,
  selectedMaterial,
  onSelectMaterial,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [mood, setMood] = useState<LightingMood>('day');
  const [preset, setPreset] = useState<CameraPreset>('overview');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    mode,
    selectedMaterial,
    mood,
    preset,
    cameraAnimating: false,
    reducedMotion: false,
  });

  const controllerRef = useRef<{
    applySceneState: () => void;
    triggerCameraPreset: (nextMode: AppMode, nextPreset: CameraPreset) => void;
  } | null>(null);

  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.selectedMaterial = selectedMaterial;
    stateRef.current.mood = mood;
    stateRef.current.preset = preset;
    controllerRef.current?.applySceneState();
  }, [mode, selectedMaterial, mood, preset]);

  // Reset camera framing when switching between Строительство and Ремонт
  useEffect(() => {
    setPreset('overview');
    controllerRef.current?.triggerCameraPreset(mode, 'overview');
  }, [mode]);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    stateRef.current.reducedMotion = Boolean(prefersReduced);

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Интерактивная 3D-сцена материалов');

    const initialW = Math.max(300, mount.clientWidth);
    const initialH = Math.max(320, mount.clientHeight);
    renderer.setSize(initialW, initialH, false);
    mount.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eae8e3');
    scene.fog = new THREE.Fog('#eae8e3', 13, 30);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, initialW / initialH, 0.1, 60);
    const startPreset = CAMERA_PRESETS[stateRef.current.mode].overview;
    camera.position.set(...startPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = Math.PI * 0.12;
    controls.target.set(...startPreset.target);
    controls.update();

    // 3-point warm/cool studio lighting rig (max 1 shadow caster)
    const hemiLight = new THREE.HemisphereLight('#dce8f5', '#c8beb0', 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff2df', 2.05);
    keyLight.position.set(6.5, 9.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    const d = 6;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#c9ddf5', 0.65);
    rimLight.position.set(-6, 5, -6);
    scene.add(rimLight);

    // Subtle interior/exterior warm accent point light (no shadow map for perf)
    const warmAccentLight = new THREE.PointLight('#ffd7a1', 1.8, 9, 1.5);
    warmAccentLight.position.set(-0.2, 2.35, -0.35);
    scene.add(warmAccentLight);

    // Track disposable textures/materials/geometries
    const textureCache = new Map<string, ProceduralTextureSet>();
    const oakFloorTex = createOakFloorTexture(maxAnisotropy);
    const contactShadowTex = createContactShadowTexture();

    const getTextureSet = (item: MaterialItem): ProceduralTextureSet => {
      const existing = textureCache.get(item.id);
      if (existing) return existing;
      const created = createSurfaceTextureSet(
        item.pbr.pattern,
        item.pbr.color,
        item.pbr.secondaryColor,
        item.pbr.repeatX,
        item.pbr.repeatY,
        maxAnisotropy
      );
      textureCache.set(item.id, created);
      return created;
    };

    // Shared materials
    const mainFinishMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.78,
      metalness: 0.02,
      bumpScale: 0.04,
      clearcoat: 0,
      clearcoatRoughness: 0.24,
      sheen: 0,
      sheenRoughness: 0.55,
    });

    const darkAluminumMat = new THREE.MeshStandardMaterial({
      color: '#252a30',
      roughness: 0.34,
      metalness: 0.85,
    });

    const brushedBrassMat = new THREE.MeshPhysicalMaterial({
      color: '#b69467',
      roughness: 0.24,
      metalness: 0.92,
      clearcoat: 0.25,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#eef5f8',
      roughness: 0.06,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.32 : 0.96,
      ior: 1.52,
      thickness: 0.25,
      depthWrite: false,
    });

    const warmStripMat = new THREE.MeshStandardMaterial({
      color: '#fff4df',
      emissive: '#ffcf8f',
      emissiveIntensity: 0.95,
      roughness: 0.3,
      metalness: 0,
    });

    const windowInteriorGlowMat = new THREE.MeshStandardMaterial({
      color: '#f2dfbe',
      emissive: '#ffb86b',
      emissiveIntensity: 0.45,
      roughness: 0.9,
      metalness: 0,
    });

    const concreteBaseMat = new THREE.MeshStandardMaterial({
      color: '#d4d3cf',
      roughness: 0.86,
      metalness: 0.02,
    });

    const warmWoodMat = new THREE.MeshStandardMaterial({
      color: '#8e613c',
      roughness: 0.66,
      metalness: 0.02,
    });

    const oakFloorMat = new THREE.MeshStandardMaterial({
      map: oakFloorTex,
      roughness: 0.58,
      metalness: 0.02,
    });

    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: '#e8e3da',
      roughness: 0.42,
      metalness: 0.03,
      clearcoat: 0.22,
    });

    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    });

    // Ground contact shadow plane at y = 0
    const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 9.5), shadowPlaneMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.002;
    scene.add(contactShadow);

    // -------------------------------------------------------------
    // 1. RENOVATION INTERIOR MODULE (composite multi-part pavilion)
    // -------------------------------------------------------------
    const renovationGroup = new THREE.Group();
    scene.add(renovationGroup);

    // Stone floor plinth grounded at y=0
    const rSlab = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 4.0), concreteBaseMat);
    rSlab.position.set(0, 0.08, 0);
    rSlab.receiveShadow = true;
    rSlab.castShadow = true;
    renovationGroup.add(rSlab);

    // Oak herringbone floor inset (offset >= 0.02 above slab to prevent z-fighting)
    const rOakFloor = new THREE.Mesh(new THREE.BoxGeometry(4.12, 0.04, 3.72), oakFloorMat);
    rOakFloor.position.set(0, 0.18, 0);
    rOakFloor.receiveShadow = true;
    renovationGroup.add(rOakFloor);

    // Shadow-gap dark aluminum skirting beneath main walls
    const rSkirtBack = new THREE.Mesh(new THREE.BoxGeometry(4.06, 0.08, 0.18), darkAluminumMat);
    rSkirtBack.position.set(0, 0.24, -1.78);
    renovationGroup.add(rSkirtBack);

    const rSkirtLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 3.68), darkAluminumMat);
    rSkirtLeft.position.set(-1.95, 0.24, -0.02);
    renovationGroup.add(rSkirtLeft);

    // Main back plastered wall (receives selected decorative finish)
    const rWallBack = new THREE.Mesh(new THREE.BoxGeometry(4.12, 2.72, 0.22), mainFinishMat);
    rWallBack.position.set(0, 1.64, -1.78);
    rWallBack.castShadow = true;
    rWallBack.receiveShadow = true;
    renovationGroup.add(rWallBack);

    // Return left wall (segmented for tall architectural window opening)
    const rWallLeftRear = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.72, 1.45), mainFinishMat);
    rWallLeftRear.position.set(-1.95, 1.64, -1.16);
    rWallLeftRear.castShadow = true;
    rWallLeftRear.receiveShadow = true;
    renovationGroup.add(rWallLeftRear);

    const rWallLeftFront = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.72, 0.85), mainFinishMat);
    rWallLeftFront.position.set(-1.95, 1.64, 1.38);
    rWallLeftFront.castShadow = true;
    rWallLeftFront.receiveShadow = true;
    renovationGroup.add(rWallLeftFront);

    const rWallLeftLintel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 1.4), mainFinishMat);
    rWallLeftLintel.position.set(-1.95, 2.79, 0.26);
    renovationGroup.add(rWallLeftLintel);

    // Architectural window frame & glass pane
    const rWinTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 1.4), darkAluminumMat);
    rWinTop.position.set(-1.95, 2.55, 0.26);
    renovationGroup.add(rWinTop);
    const rWinBot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 1.4), darkAluminumMat);
    rWinBot.position.set(-1.95, 0.24, 0.26);
    renovationGroup.add(rWinBot);
    const rWinMid = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.34, 0.05), darkAluminumMat);
    rWinMid.position.set(-1.95, 1.4, 0.26);
    renovationGroup.add(rWinMid);
    const rWinGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.28), glassMat);
    rWinGlass.rotation.y = Math.PI / 2;
    rWinGlass.position.set(-1.95, 1.4, 0.26);
    rWinGlass.renderOrder = 2;
    renovationGroup.add(rWinGlass);

    // Recessed architectural wall niche panel with brass frame & shelf
    const rNicheBacking = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 1.9, 0.08),
      new THREE.MeshStandardMaterial({ color: '#c4b8a8', roughness: 0.72, metalness: 0.05 })
    );
    rNicheBacking.position.set(0.72, 1.56, -1.65);
    rNicheBacking.receiveShadow = true;
    renovationGroup.add(rNicheBacking);

    // Brushed brass perimeter trim around niche
    const brassTop = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.035, 0.14), brushedBrassMat);
    brassTop.position.set(0.72, 2.52, -1.64);
    renovationGroup.add(brassTop);
    const brassBot = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.035, 0.18), brushedBrassMat);
    brassBot.position.set(0.72, 0.61, -1.62);
    renovationGroup.add(brassBot);
    const brassLeft = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.94, 0.14), brushedBrassMat);
    brassLeft.position.set(0.01, 1.56, -1.64);
    renovationGroup.add(brassLeft);
    const brassRight = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.94, 0.14), brushedBrassMat);
    brassRight.position.set(1.43, 1.56, -1.64);
    renovationGroup.add(brassRight);

    // Floating shelf inside niche
    const rShelf = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.05, 0.26), warmWoodMat);
    rShelf.position.set(0.72, 1.18, -1.56);
    rShelf.castShadow = true;
    rShelf.receiveShadow = true;
    renovationGroup.add(rShelf);

    // Concealed warm ceiling cove light strip
    const rCeilingBeam = new THREE.Mesh(new THREE.BoxGeometry(4.12, 0.14, 0.56), concreteBaseMat);
    rCeilingBeam.position.set(0, 3.07, -1.6);
    rCeilingBeam.castShadow = true;
    renovationGroup.add(rCeilingBeam);

    const rLedStrip = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.03, 0.05), warmStripMat);
    rLedStrip.position.set(0, 2.98, -1.52);
    renovationGroup.add(rLedStrip);

    // Sculptural travertine plinth & LatheGeometry ceramic vessel
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.78, 36), concreteBaseMat);
    pedestal.position.set(-0.68, 0.59, -0.78);
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    renovationGroup.add(pedestal);

    const vasePts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.11, 0.0),
      new THREE.Vector2(0.18, 0.12),
      new THREE.Vector2(0.2, 0.26),
      new THREE.Vector2(0.14, 0.42),
      new THREE.Vector2(0.08, 0.52),
      new THREE.Vector2(0.095, 0.56),
      new THREE.Vector2(0.068, 0.56),
    ];
    const vaseGeo = new THREE.LatheGeometry(vasePts, 32);
    const vase = new THREE.Mesh(vaseGeo, ceramicMat);
    vase.position.set(-0.68, 0.98, -0.78);
    vase.castShadow = true;
    vase.receiveShadow = true;
    renovationGroup.add(vase);

    // Accent travertine sample board leaning near pedestal
    const sampleBoard = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.84, 0.045), mainFinishMat);
    sampleBoard.position.set(0.62, 0.62, -0.95);
    sampleBoard.rotation.x = -0.14;
    sampleBoard.rotation.y = -0.18;
    sampleBoard.castShadow = true;
    sampleBoard.receiveShadow = true;
    renovationGroup.add(sampleBoard);

    const sampleTrim = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.88, 0.03), darkAluminumMat);
    sampleTrim.position.set(0.62, 0.62, -0.975);
    sampleTrim.rotation.x = -0.14;
    sampleTrim.rotation.y = -0.18;
    renovationGroup.add(sampleTrim);

    // -------------------------------------------------------------
    // 2. CONSTRUCTION HOUSE MODULE (modern minimalist residence)
    // -------------------------------------------------------------
    const houseGroup = new THREE.Group();
    scene.add(houseGroup);

    // Landscaped concrete & stone plinth grounded at y=0
    const hSiteBase = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.14, 4.9), concreteBaseMat);
    hSiteBase.position.set(0, 0.07, 0);
    hSiteBase.receiveShadow = true;
    hSiteBase.castShadow = true;
    houseGroup.add(hSiteBase);

    // Inset lawn strip (offset slightly above base to prevent z-fighting)
    const lawnMat = new THREE.MeshStandardMaterial({
      color: '#738268',
      roughness: 0.94,
      metalness: 0,
    });
    const hLawn = new THREE.Mesh(new THREE.BoxGeometry(5.86, 0.03, 1.48), lawnMat);
    hLawn.position.set(0, 0.155, 1.6);
    hLawn.receiveShadow = true;
    houseGroup.add(hLawn);

    // Thermo-wood entrance terrace deck & concrete steps
    const hDeck = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.12, 1.38), warmWoodMat);
    hDeck.position.set(-0.85, 0.2, 0.92);
    hDeck.castShadow = true;
    hDeck.receiveShadow = true;
    houseGroup.add(hDeck);

    const hStep = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.42), concreteBaseMat);
    hStep.position.set(-1.3, 0.185, 1.72);
    hStep.receiveShadow = true;
    houseGroup.add(hStep);

    // Ground floor monolithic volume (receives selected facade material)
    const hGroundVol = new THREE.Mesh(new THREE.BoxGeometry(4.65, 1.52, 2.7), mainFinishMat);
    hGroundVol.position.set(0.1, 0.96, -0.58);
    hGroundVol.castShadow = true;
    hGroundVol.receiveShadow = true;
    houseGroup.add(hGroundVol);

    // Cantilevered upper floor volume
    const hUpperVol = new THREE.Mesh(new THREE.BoxGeometry(5.1, 1.38, 2.95), mainFinishMat);
    hUpperVol.position.set(-0.18, 2.41, -0.36);
    hUpperVol.castShadow = true;
    hUpperVol.receiveShadow = true;
    houseGroup.add(hUpperVol);

    // Warm timber soffit under overhang
    const hSoffit = new THREE.Mesh(new THREE.BoxGeometry(5.04, 0.045, 0.65), warmWoodMat);
    hSoffit.position.set(-0.18, 1.7, 0.78);
    houseGroup.add(hSoffit);

    // Accent timber vertical cladding panel on upper facade
    const hWoodAccent = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.24, 0.07), warmWoodMat);
    hWoodAccent.position.set(1.52, 2.41, 1.13);
    hWoodAccent.castShadow = true;
    houseGroup.add(hWoodAccent);

    // Dark charcoal roof parapet fascia cap
    const hRoofCap = new THREE.Mesh(new THREE.BoxGeometry(5.24, 0.14, 3.09), darkAluminumMat);
    hRoofCap.position.set(-0.18, 3.16, -0.36);
    hRoofCap.castShadow = true;
    houseGroup.add(hRoofCap);

    // Ground floor panoramic glass window + warm interior backing + mullions
    const gfBackGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 1.28),
      windowInteriorGlowMat
    );
    gfBackGlow.position.set(-0.62, 0.94, 0.775);
    houseGroup.add(gfBackGlow);

    const gfGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.28), glassMat);
    gfGlass.position.set(-0.62, 0.94, 0.79);
    gfGlass.renderOrder = 2;
    houseGroup.add(gfGlass);

    for (let i = 0; i <= 3; i++) {
      const mx = -1.92 + i * 0.866;
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.32, 0.08), darkAluminumMat);
      mullion.position.set(mx, 0.94, 0.78);
      houseGroup.add(mullion);
    }
    const gfTopFrame = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.06, 0.09), darkAluminumMat);
    gfTopFrame.position.set(-0.62, 1.58, 0.78);
    houseGroup.add(gfTopFrame);

    // Upper floor panoramic window + mullions
    const ufBackGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 1.05),
      windowInteriorGlowMat
    );
    ufBackGlow.position.set(-0.88, 2.41, 1.12);
    houseGroup.add(ufBackGlow);

    const ufGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.05), glassMat);
    ufGlass.position.set(-0.88, 2.41, 1.135);
    ufGlass.renderOrder = 2;
    houseGroup.add(ufGlass);

    for (let i = 0; i <= 3; i++) {
      const mx = -2.28 + i * 0.933;
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.09, 0.08), darkAluminumMat);
      mullion.position.set(mx, 2.41, 1.125);
      houseGroup.add(mullion);
    }

    // Cantilevered concrete balcony slab + glass balustrade
    const balconySlab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.02), concreteBaseMat);
    balconySlab.position.set(-1.32, 1.72, 1.38);
    balconySlab.castShadow = true;
    balconySlab.receiveShadow = true;
    houseGroup.add(balconySlab);

    const balGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.74, 0.56), glassMat);
    balGlass.position.set(-1.32, 2.06, 1.87);
    balGlass.renderOrder = 3;
    houseGroup.add(balGlass);

    const balHandrail = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.035, 0.045), darkAluminumMat);
    balHandrail.position.set(-1.32, 2.35, 1.87);
    houseGroup.add(balHandrail);

    // Subtle exterior bollard garden lights
    [-2.35, -0.35, 1.85].forEach((bx) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.06), darkAluminumMat);
      post.position.set(bx, 0.34, 2.08);
      post.castShadow = true;
      houseGroup.add(post);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.04, 0.065), warmStripMat);
      cap.position.set(bx, 0.5, 2.08);
      houseGroup.add(cap);
    });

    // Render scheduling (on-demand + software WebGL afterDraw fence)
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        let needsMore = false;

        if (stateRef.current.cameraAnimating) {
          const dampK = stateRef.current.reducedMotion ? 40 : 6.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, dampK, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, dampK, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, dampK, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, dampK, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, dampK, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, dampK, dt);

          const distPos = camera.position.distanceTo(_targetPos);
          const distLook = controls.target.distanceTo(_targetLook);
          if (distPos < 0.015 && distLook < 0.015) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            stateRef.current.cameraAnimating = false;
          } else {
            needsMore = true;
          }
        }

        // Smooth background color shift
        const targetBg =
          stateRef.current.mode === 'renovation'
            ? stateRef.current.mood === 'day'
              ? _bgDayRenovation
              : _bgEveRenovation
            : stateRef.current.mood === 'day'
              ? _bgDayConstruction
              : _bgEveConstruction;

        if (Math.abs(_curBg.r - targetBg.r) + Math.abs(_curBg.g - targetBg.g) + Math.abs(_curBg.b - targetBg.b) > 0.008) {
          _curBg.lerp(targetBg, stateRef.current.reducedMotion ? 1 : 1 - Math.exp(-8 * dt));
          scene.background = _curBg;
          if (scene.fog instanceof THREE.Fog) {
            scene.fog.color.copy(_curBg);
          }
          needsMore = true;
        } else {
          _curBg.copy(targetBg);
          scene.background = _curBg;
          if (scene.fog instanceof THREE.Fog) {
            scene.fog.color.copy(_curBg);
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const applySceneState = () => {
      const { mode: m, selectedMaterial: mat, mood: md } = stateRef.current;

      renovationGroup.visible = m === 'renovation';
      houseGroup.visible = m === 'construction';

      // Update PBR finish maps
      const texSet = getTextureSet(mat);
      mainFinishMat.map = texSet.map;
      mainFinishMat.bumpMap = texSet.bumpMap;
      mainFinishMat.roughnessMap = texSet.roughnessMap;
      mainFinishMat.bumpScale = mat.pbr.bumpScale;
      mainFinishMat.roughness = mat.pbr.roughness;
      mainFinishMat.metalness = mat.pbr.metalness;
      mainFinishMat.clearcoat = mat.pbr.clearcoat ?? 0;
      mainFinishMat.sheen = mat.pbr.sheen ?? 0;
      mainFinishMat.needsUpdate = true;

      // Lighting mood tuning
      if (md === 'day') {
        keyLight.intensity = 2.05;
        keyLight.color.set('#fff2df');
        keyLight.position.set(6.5, 9.5, 5.5);
        hemiLight.intensity = 0.92;
        hemiLight.color.set('#dce8f5');
        hemiLight.groundColor.set('#c8beb0');
        rimLight.intensity = 0.65;
        warmAccentLight.intensity = 1.4;
        warmStripMat.emissiveIntensity = 0.8;
        windowInteriorGlowMat.emissiveIntensity = 0.35;
        shadowPlaneMat.opacity = 0.5;
        renderer.toneMappingExposure = 1.08;
      } else {
        keyLight.intensity = 0.52;
        keyLight.color.set('#9ab4d6');
        keyLight.position.set(-5.0, 7.5, 4.0);
        hemiLight.intensity = 0.34;
        hemiLight.color.set('#647b9c');
        hemiLight.groundColor.set('#282522');
        rimLight.intensity = 0.45;
        warmAccentLight.intensity = 3.8;
        warmStripMat.emissiveIntensity = 2.2;
        windowInteriorGlowMat.emissiveIntensity = 1.45;
        shadowPlaneMat.opacity = 0.65;
        renderer.toneMappingExposure = 1.02;
      }

      requestRender();
    };

    const triggerCameraPreset = (nextMode: AppMode, nextPreset: CameraPreset) => {
      const cfg = CAMERA_PRESETS[nextMode][nextPreset];
      _targetPos.set(...cfg.pos);
      _targetLook.set(...cfg.target);
      stateRef.current.cameraAnimating = true;
      lastTime = performance.now();
      requestRender();
    };

    controllerRef.current = { applySceneState, triggerCameraPreset };

    const handleControlStart = () => {
      stateRef.current.cameraAnimating = false;
    };
    const handleControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
      applySceneState();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const handleResize = () => {
      if (!mount || disposed) return;
      const w = Math.max(240, mount.clientWidth);
      const h = Math.max(280, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

    applySceneState();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    return () => {
      disposed = true;
      controllerRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      textureCache.forEach((set) => set.dispose());
      oakFloorTex.dispose();
      contactShadowTex.dispose();
      envTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((mat) => mat.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePresetClick = (nextPreset: CameraPreset) => {
    setPreset(nextPreset);
    controllerRef.current?.triggerCameraPreset(mode, nextPreset);
  };

  const fallbackImg =
    mode === 'renovation'
      ? COMPANY_INFO.heroImageRenovation
      : COMPANY_INFO.heroImageConstruction;

  const isEvening = mood === 'evening';

  return (
    <div className="relative h-full min-h-[420px] w-full overflow-hidden rounded-3xl border border-white/12 bg-[#eae8e3] lg:min-h-[540px]">
      {webglFailed ? (
        <div className="relative h-full w-full">
          <img
            src={fallbackImg}
            alt={mode === 'renovation' ? 'Интерьер с декоративной штукатуркой' : 'Современный загородный дом'}
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 text-white">
            <p className="text-sm font-medium">{selectedMaterial.name}</p>
            <p className="mt-1 text-xs text-white/80">
              Предпросмотр в 2D: на этом устройстве отключено аппаратное ускорение WebGL.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Dedicated isolated WebGL mount — no sibling React HUD elements inside */}
          <div ref={canvasMountRef} className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />

          {/* Minimal static top-left material readout (opaque/translucent, NO backdrop-blur over WebGL) */}
          <div
            className={`pointer-events-none absolute left-4 top-4 rounded-2xl px-3.5 py-2.5 transition-colors duration-200 ${
              isEvening
                ? 'webgl-dock-dark text-white'
                : 'webgl-dock text-[#17191C]'
            }`}
          >
            <p className="text-xs font-semibold leading-tight">{selectedMaterial.name}</p>
            <p
              className={`mt-0.5 text-[11px] leading-tight ${
                isEvening ? 'text-white/70' : 'text-[#5A5F66]'
              }`}
            >
              {mode === 'renovation' ? 'Интерьер · фрагмент 1:1' : 'Дом · фасадный модуль'}
            </p>
          </div>

          {/* Collapsible unified bottom control dock (zero viewport occlusion) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center px-3">
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              className={`pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-xl px-3 py-1 text-[11px] font-medium transition-colors ${
                isEvening
                  ? 'webgl-dock-dark text-white/90 hover:text-white'
                  : 'webgl-dock text-[#17191C] hover:bg-white'
              }`}
              aria-expanded={!dockCollapsed}
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  <span>Показать панель</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>Скрыть панель</span>
                </>
              )}
            </button>

            <div
              className={`pointer-events-auto w-full max-w-[680px] rounded-2xl p-2.5 transition-all duration-200 ${
                dockCollapsed
                  ? 'pointer-events-none translate-y-24 opacity-0'
                  : 'translate-y-0 opacity-100'
              } ${isEvening ? 'webgl-dock-dark text-white' : 'webgl-dock text-[#17191C]'}`}
            >
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                {/* Material finish swatches */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
                  {materials.map((item) => {
                    const active = item.id === selectedMaterial.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectMaterial(item)}
                        title={item.name}
                        aria-label={`Выбрать ${item.name}`}
                        className={`relative h-9 w-9 shrink-0 rounded-xl transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                          active
                            ? isEvening
                              ? 'scale-105 ring-2 ring-white ring-offset-2 ring-offset-[#141a21]'
                              : 'scale-105 ring-2 ring-[#17191C] ring-offset-2 ring-offset-[#f8f7f4]'
                            : 'opacity-85 hover:opacity-100'
                        }`}
                        style={{ background: item.swatchGradient }}
                      />
                    );
                  })}
                </div>

                {/* Camera & Lighting controls */}
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  <div
                    className={`flex items-center rounded-xl p-0.5 ${
                      isEvening ? 'bg-white/10' : 'bg-black/6'
                    }`}
                  >
                    {(
                      [
                        ['overview', 'Общий'],
                        ['detail', 'Фактура'],
                        ['top', 'Сверху'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handlePresetClick(id)}
                        className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                          preset === id
                            ? isEvening
                              ? 'bg-white text-[#141a21]'
                              : 'bg-[#17191C] text-white'
                            : isEvening
                              ? 'text-white/75 hover:text-white'
                              : 'text-[#4A4F57] hover:text-[#17191C]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setMood((prev) => (prev === 'day' ? 'evening' : 'day'))}
                    aria-label={mood === 'day' ? 'Включить вечерний свет' : 'Включить дневной свет'}
                    title={mood === 'day' ? 'Вечерний свет' : 'Дневной свет'}
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isEvening
                        ? 'bg-white/12 text-amber-200 hover:bg-white/20'
                        : 'bg-black/6 text-[#17191C] hover:bg-black/12'
                    }`}
                  >
                    {mood === 'day' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePresetClick('overview')}
                    aria-label="Сбросить ракурс камеры"
                    title="Сбросить ракурс"
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isEvening
                        ? 'bg-white/12 text-white/80 hover:bg-white/20'
                        : 'bg-black/6 text-[#17191C] hover:bg-black/12'
                    }`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
