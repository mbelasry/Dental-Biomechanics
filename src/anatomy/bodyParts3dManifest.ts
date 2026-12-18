export const BODYPARTS3D_GLB_PATH = '/models/bodyparts3d/teeth.glb' as const;

export type BodyParts3DRole =
  | 'tooth'
  | 'upper_gum'
  | 'lower_gum'
  | 'right_maxilla'
  | 'left_maxilla'
  | 'mandible';

export interface BodyParts3DStructureEntry {
  nodeName: string; // Exact mesh/node name inside teeth.glb
  fmaId: string; // e.g. 'FMA55696', 'FMA59763', 'FMA52748'
  role: BodyParts3DRole;
  fdi?: string; // Present for the 28 permanent teeth ('11'..'17', '21'..'27', '31'..'37', '41'..'47')
  arch?: 'maxillary' | 'mandibular';
  side?: 'right' | 'left';
  /** Calibrated world-space [x, y, z] in aligned BodyParts3D viewer frame */
  worldCenter: [number, number, number];
  /** Calibrated world-space [x, y, z] crown/occlusal anchor for nomenclature pills & contact halos */
  crownAnchor?: [number, number, number];
  /** Calibrated world-space [x, y, z] outward buccal/labial pill anchor (non-overlapping in full-arch view) */
  labelAnchor?: [number, number, number];
  /** Calibrated world-space [x, y, z] root apex region */
  rootApexAnchor?: [number, number, number];
  /** Raw GLB bounding box extents */
  rawBounds: {
    min: [number, number, number];
    max: [number, number, number];
    size: [number, number, number];
  };
}

export interface BodyParts3DCalibratedMetrics {
  /** Uniform scale converting raw GLB units to Dental3DViewer world units */
  worldScale: number;
  /** Rigid rotation [rx, ry, rz] (rad) aligning raw GLB frame to (+X left, +Y superior, +Z anterior) */
  alignRotation: [number, number, number];
  /** World-space translation [tx, ty, tz] applied after rotation & scaling to center occlusal midline at [0, 0, 0] */
  originOffset: [number, number, number];
  /** Exact bilateral condylar hinge pivot [0, y, z] in calibrated world space */
  condylePivot: [number, number, number];
  /** Bilateral condylar half-width along X in calibrated world space */
  condyleHalfWidth: number;
  /** World units per anatomical millimeter calibrated from mandible condyle-to-incisor span */
  mmToWorld: number;
  /** Upper and lower central incisal edge anchors in calibrated world space */
  upperIncisorWorld: [number, number, number];
  lowerIncisorWorld: [number, number, number];
  /** World-space arch bounding box for compass/quadrant/midline placement */
  archBounds: {
    min: [number, number, number];
    max: [number, number, number];
  };
}

export const BODYPARTS3D_CONTEXT_NODES = {
  upperGum: 'upper-gum',
  lowerGum: 'lower-gum',
  rightMaxilla: 'right-maxilla',
  leftMaxilla: 'left-maxilla',
  mandible: 'mandible',
} as const;

/**
 * Calibrated from binary GLB inspection of `public/models/bodyparts3d/teeth.glb`:
 * - Raw units encode `0.025` units per mm (mandible width `2.660` = `106.4 mm`,
 *   condyle-to-lower-incisor span `2.417` = `96.68 mm`).
 * - Native axes are already `+X` patient left, `+Y` superior, `+Z` anterior
 *   (condylar roll/yaw < 0.04 deg).
 * - `worldScale = 2.4` yields a `3.936` world-unit arch width and exact `mmToWorld = 0.06`.
 * - `originOffset = [0, 1.31, -1.074]` places the occlusal plane at `y ≈ 0` and arch center at `[0, 0, 0]`.
 */
export const BODYPARTS3D_METRICS: BodyParts3DCalibratedMetrics = {
  worldScale: 2.4,
  alignRotation: [0, 0, 0],
  originOffset: [0, 1.31, -1.074],
  condylePivot: [0, 2.858, -3.5976],
  condyleHalfWidth: 2.6292,
  mmToWorld: 0.06,
  upperIncisorWorld: [0, -0.161, 1.5949],
  lowerIncisorWorld: [0, -0.158, 1.3576],
  archBounds: {
    min: [-1.9681, -1.7104, -1.7101],
    max: [1.9682, 1.7318, 1.7105],
  },
};

export const BODYPARTS3D_STRUCTURES: readonly BodyParts3DStructureEntry[] = [
  {
    nodeName: 'upper-right-central-incisor',
    fmaId: 'FMA55681',
    role: 'tooth',
    fdi: '11',
    arch: 'maxillary',
    side: 'right',
    worldCenter: [-0.2759, 0.5945, 1.3233],
    crownAnchor: [-0.2876, -0.0761, 1.5661],
    labelAnchor: [-0.3176, 0.0239, 1.8042],
    rootApexAnchor: [-0.198, 1.3271, 0.981],
    rawBounds: {
      min: [-0.2258, -0.628, 0.838],
      max: [-0.0041, 0.0318, 1.1598],
      size: [0.2218, 0.6598, 0.3218],
    },
  },
  {
    nodeName: 'upper-right-lateral-incisor',
    fmaId: 'FMA55680',
    role: 'tooth',
    fdi: '12',
    arch: 'maxillary',
    side: 'right',
    worldCenter: [-0.6865, 0.6284, 1.185],
    crownAnchor: [-0.7593, -0.1177, 1.3569],
    labelAnchor: [-0.8419, -0.0177, 1.5822],
    rootApexAnchor: [-0.5361, 1.4361, 0.9173],
    rawBounds: {
      min: [-0.4057, -0.6455, 0.7998],
      max: [-0.1664, 0.0775, 1.0827],
      size: [0.2394, 0.723, 0.2829],
    },
  },
  {
    nodeName: 'upper-right-canine',
    fmaId: 'FMA55798',
    role: 'tooth',
    fdi: '13',
    arch: 'maxillary',
    side: 'right',
    worldCenter: [-1.0487, 0.7898, 0.9859],
    crownAnchor: [-1.1131, 0.0173, 1.0063],
    labelAnchor: [-1.2435, 0.1173, 1.2078],
    rootApexAnchor: [-0.8595, 1.6561, 0.7704],
    rawBounds: {
      min: [-0.5527, -0.609, 0.7418],
      max: [-0.3212, 0.1755, 0.9748],
      size: [0.2314, 0.7845, 0.233],
    },
  },
  {
    nodeName: 'upper-right-first-premolar',
    fmaId: 'FMA55689',
    role: 'tooth',
    fdi: '14',
    arch: 'maxillary',
    side: 'right',
    worldCenter: [-1.2329, 0.7982, 0.5204],
    crownAnchor: [-1.2505, 0.0796, 0.5156],
    labelAnchor: [-1.4216, 0.1796, 0.6839],
    rootApexAnchor: [-1.137, 1.5868, 0.4734],
    rawBounds: {
      min: [-0.6326, -0.5688, 0.5639],
      max: [-0.3948, 0.1423, 0.7648],
      size: [0.2378, 0.711, 0.2009],
    },
  },
  {
    nodeName: 'upper-right-second-premolar',
    fmaId: 'FMA55688',
    role: 'tooth',
    fdi: '15',
    arch: 'maxillary',
    side: 'right',
    worldCenter: [-1.4189, 0.7895, 0.152],
    crownAnchor: [-1.437, 0.135, 0.1415],
    labelAnchor: [-1.6432, 0.235, 0.2643],
    rootApexAnchor: [-1.3667, 1.5039, 0.1369],
    rawBounds: {
      min: [-0.7074, -0.5412, 0.4161],
      max: [-0.475, 0.1075, 0.6055],
      size: [0.2323, 0.6487, 0.1894],
    },
  },
  {
    nodeName: 'upper-right-first-molar',
    fmaId: 'FMA55698',
    role: 'tooth',
    fdi: '16',
    arch: 'maxillary',
    side: 'right',
    worldCenter: [-1.4858, 0.8693, -0.3856],
    crownAnchor: [-1.5297, 0.2637, -0.395],
    labelAnchor: [-1.7646, 0.3637, -0.3461],
    rootApexAnchor: [-1.4813, 1.5395, -0.331],
    rawBounds: {
      min: [-0.7636, -0.4905, 0.1431],
      max: [-0.4746, 0.1233, 0.4306],
      size: [0.289, 0.6138, 0.2875],
    },
  },
  {
    nodeName: 'upper-right-second-molar',
    fmaId: 'FMA55697',
    role: 'tooth',
    fdi: '17',
    arch: 'maxillary',
    side: 'right',
    worldCenter: [-1.4556, 1.0289, -0.9062],
    crownAnchor: [-1.5534, 0.4676, -0.928],
    labelAnchor: [-1.7912, 0.5676, -0.9607],
    rootApexAnchor: [-1.4075, 1.6576, -0.9164],
    rawBounds: {
      min: [-0.7554, -0.4005, -0.0526],
      max: [-0.4576, 0.1663, 0.1924],
      size: [0.2978, 0.5668, 0.245],
    },
  },
  {
    nodeName: 'upper-left-central-incisor',
    fmaId: 'FMA55682',
    role: 'tooth',
    fdi: '21',
    arch: 'maxillary',
    side: 'left',
    worldCenter: [0.2752, 0.5951, 1.3241],
    crownAnchor: [0.2858, -0.0734, 1.5655],
    labelAnchor: [0.3157, 0.0266, 1.8036],
    rootApexAnchor: [0.1974, 1.3287, 0.9845],
    rawBounds: {
      min: [0.004, -0.6283, 0.8382],
      max: [0.2253, 0.0325, 1.1602],
      size: [0.2213, 0.6608, 0.322],
    },
  },
  {
    nodeName: 'upper-left-lateral-incisor',
    fmaId: 'FMA55683',
    role: 'tooth',
    fdi: '22',
    arch: 'maxillary',
    side: 'left',
    worldCenter: [0.6864, 0.6287, 1.196],
    crownAnchor: [0.763, -0.1092, 1.3713],
    labelAnchor: [0.8454, -0.0092, 1.5967],
    rootApexAnchor: [0.5274, 1.4351, 0.9154],
    rawBounds: {
      min: [0.1659, -0.6455, 0.7999],
      max: [0.4061, 0.0777, 1.0917],
      size: [0.2403, 0.7233, 0.2918],
    },
  },
  {
    nodeName: 'upper-left-canine',
    fmaId: 'FMA55799',
    role: 'tooth',
    fdi: '23',
    arch: 'maxillary',
    side: 'left',
    worldCenter: [1.0484, 0.7904, 0.9862],
    crownAnchor: [1.1041, 0.0149, 1.0083],
    labelAnchor: [1.2336, 0.1149, 1.2104],
    rootApexAnchor: [0.8717, 1.644, 0.7721],
    rawBounds: {
      min: [0.3212, -0.6087, 0.7421],
      max: [0.5524, 0.1758, 0.9747],
      size: [0.2312, 0.7845, 0.2326],
    },
  },
  {
    nodeName: 'upper-left-first-premolar',
    fmaId: 'FMA55690',
    role: 'tooth',
    fdi: '24',
    arch: 'maxillary',
    side: 'left',
    worldCenter: [1.2326, 0.7973, 0.5196],
    crownAnchor: [1.2438, 0.0784, 0.5171],
    labelAnchor: [1.4143, 0.1784, 0.6859],
    rootApexAnchor: [1.1328, 1.5896, 0.4731],
    rawBounds: {
      min: [0.3952, -0.5692, 0.5637],
      max: [0.632, 0.142, 0.7643],
      size: [0.2368, 0.7112, 0.2006],
    },
  },
  {
    nodeName: 'upper-left-second-premolar',
    fmaId: 'FMA55691',
    role: 'tooth',
    fdi: '25',
    arch: 'maxillary',
    side: 'left',
    worldCenter: [1.4174, 0.7898, 0.1523],
    crownAnchor: [1.4374, 0.1332, 0.145],
    labelAnchor: [1.6435, 0.2332, 0.2682],
    rootApexAnchor: [1.34, 1.5037, 0.1346],
    rawBounds: {
      min: [0.4744, -0.541, 0.4163],
      max: [0.7068, 0.1075, 0.6057],
      size: [0.2324, 0.6485, 0.1894],
    },
  },
  {
    nodeName: 'upper-left-first-molar',
    fmaId: 'FMA55699',
    role: 'tooth',
    fdi: '26',
    arch: 'maxillary',
    side: 'left',
    worldCenter: [1.4847, 0.8699, -0.3856],
    crownAnchor: [1.5251, 0.2631, -0.3974],
    labelAnchor: [1.7601, 0.3631, -0.3487],
    rootApexAnchor: [1.4673, 1.5356, -0.3243],
    rawBounds: {
      min: [0.4739, -0.4905, 0.1426],
      max: [0.7633, 0.1238, 0.4311],
      size: [0.2894, 0.6143, 0.2885],
    },
  },
  {
    nodeName: 'upper-left-second-molar',
    fmaId: 'FMA55700',
    role: 'tooth',
    fdi: '27',
    arch: 'maxillary',
    side: 'left',
    worldCenter: [1.4546, 1.0286, -0.9061],
    crownAnchor: [1.5617, 0.4712, -0.9412],
    labelAnchor: [1.7992, 0.5712, -0.9757],
    rootApexAnchor: [1.4081, 1.6565, -0.9116],
    rawBounds: {
      min: [0.4579, -0.4005, -0.0533],
      max: [0.7543, 0.166, 0.1932],
      size: [0.2963, 0.5665, 0.2465],
    },
  },
  {
    nodeName: 'lower-left-central-incisor',
    fmaId: 'FMA57143',
    role: 'tooth',
    fdi: '31',
    arch: 'mandibular',
    side: 'left',
    worldCenter: [0.1857, -0.8905, 0.8723],
    crownAnchor: [0.2014, -0.2321, 1.3113],
    labelAnchor: [0.2252, -0.3321, 1.5502],
    rootApexAnchor: [0.116, -1.5894, 0.3894],
    rawBounds: {
      min: [0.0039, -1.2352, 0.5832],
      max: [0.1509, -0.5985, 1.0387],
      size: [0.1471, 0.6367, 0.4555],
    },
  },
  {
    nodeName: 'lower-left-lateral-incisor',
    fmaId: 'FMA57141',
    role: 'tooth',
    fdi: '32',
    arch: 'mandibular',
    side: 'left',
    worldCenter: [0.4862, -0.8824, 0.8729],
    crownAnchor: [0.5422, -0.2321, 1.2119],
    labelAnchor: [0.6072, -0.3321, 1.443],
    rootApexAnchor: [0.2941, -1.5909, 0.4191],
    rawBounds: {
      min: [0.1043, -1.2277, 0.6009],
      max: [0.3008, -0.5993, 1.0215],
      size: [0.1965, 0.6285, 0.4207],
    },
  },
  {
    nodeName: 'lower-left-canine',
    fmaId: 'FMA55687',
    role: 'tooth',
    fdi: '33',
    arch: 'mandibular',
    side: 'left',
    worldCenter: [0.7586, -0.9055, 0.673],
    crownAnchor: [0.8564, -0.2279, 0.9665],
    labelAnchor: [0.9654, -0.3279, 1.1804],
    rootApexAnchor: [0.7248, -1.6433, 0.2793],
    rawBounds: {
      min: [0.2084, -1.2585, 0.533],
      max: [0.4238, -0.5878, 0.9229],
      size: [0.2154, 0.6707, 0.3899],
    },
  },
  {
    nodeName: 'lower-left-first-premolar',
    fmaId: 'FMA55693',
    role: 'tooth',
    fdi: '34',
    arch: 'mandibular',
    side: 'left',
    worldCenter: [1.0313, -0.7399, 0.3358],
    crownAnchor: [1.0134, -0.1738, 0.5055],
    labelAnchor: [1.1667, -0.2738, 0.6901],
    rootApexAnchor: [1.0548, -1.3583, -0.0036],
    rawBounds: {
      min: [0.3308, -1.1352, 0.4109],
      max: [0.5286, -0.573, 0.764],
      size: [0.1978, 0.5622, 0.3531],
    },
  },
  {
    nodeName: 'lower-left-second-premolar',
    fmaId: 'FMA55692',
    role: 'tooth',
    fdi: '35',
    arch: 'mandibular',
    side: 'left',
    worldCenter: [1.2171, -0.6904, -0.0501],
    crownAnchor: [1.1905, -0.1025, 0.0986],
    labelAnchor: [1.3887, -0.2025, 0.2339],
    rootApexAnchor: [1.3216, -1.3423, -0.383],
    rawBounds: {
      min: [0.4056, -1.1257, 0.2604],
      max: [0.6086, -0.5412, 0.5929],
      size: [0.203, 0.5845, 0.3325],
    },
  },
  {
    nodeName: 'lower-left-first-molar',
    fmaId: 'FMA55704',
    role: 'tooth',
    fdi: '36',
    arch: 'mandibular',
    side: 'left',
    worldCenter: [1.394, -0.4018, -0.499],
    crownAnchor: [1.318, 0.0872, -0.4426],
    labelAnchor: [1.5531, -0.0128, -0.3942],
    rootApexAnchor: [1.5649, -0.9238, -0.7648],
    rawBounds: {
      min: [0.4267, -0.9595, 0.0508],
      max: [0.735, -0.467, 0.4284],
      size: [0.3084, 0.4925, 0.3777],
    },
  },
  {
    nodeName: 'lower-left-second-molar',
    fmaId: 'FMA55703',
    role: 'tooth',
    fdi: '37',
    arch: 'mandibular',
    side: 'left',
    worldCenter: [1.6053, -0.1102, -1.2151],
    crownAnchor: [1.5736, 0.3443, -1.1142],
    labelAnchor: [1.8062, 0.2443, -1.1734],
    rootApexAnchor: [1.7483, -0.6206, -1.36],
    rawBounds: {
      min: [0.5176, -0.8255, -0.265],
      max: [0.8201, -0.358, 0.1475],
      size: [0.3025, 0.4675, 0.4125],
    },
  },
  {
    nodeName: 'lower-right-central-incisor',
    fmaId: 'FMA57142',
    role: 'tooth',
    fdi: '41',
    arch: 'mandibular',
    side: 'right',
    worldCenter: [-0.1871, -0.8896, 0.8723],
    crownAnchor: [-0.1992, -0.234, 1.3127],
    labelAnchor: [-0.2227, -0.334, 1.5515],
    rootApexAnchor: [-0.1153, -1.5831, 0.3934],
    rawBounds: {
      min: [-0.1514, -1.2348, 0.583],
      max: [-0.0045, -0.5982, 1.0389],
      size: [0.1469, 0.6365, 0.4559],
    },
  },
  {
    nodeName: 'lower-right-lateral-incisor',
    fmaId: 'FMA57140',
    role: 'tooth',
    fdi: '42',
    arch: 'mandibular',
    side: 'right',
    worldCenter: [-0.4874, -0.8824, 0.8736],
    crownAnchor: [-0.5415, -0.2242, 1.2273],
    labelAnchor: [-0.6059, -0.3242, 1.4585],
    rootApexAnchor: [-0.298, -1.6008, 0.418],
    rawBounds: {
      min: [-0.3012, -1.2277, 0.6007],
      max: [-0.105, -0.5993, 1.0223],
      size: [0.1962, 0.6285, 0.4216],
    },
  },
  {
    nodeName: 'lower-right-canine',
    fmaId: 'FMA55686',
    role: 'tooth',
    fdi: '43',
    arch: 'mandibular',
    side: 'right',
    worldCenter: [-0.7597, -0.9055, 0.6729],
    crownAnchor: [-0.8576, -0.2332, 0.95],
    labelAnchor: [-0.9676, -0.3332, 1.1633],
    rootApexAnchor: [-0.7299, -1.6431, 0.2831],
    rawBounds: {
      min: [-0.4244, -1.2585, 0.5329],
      max: [-0.2087, -0.5878, 0.9229],
      size: [0.2156, 0.6707, 0.39],
    },
  },
  {
    nodeName: 'lower-right-first-premolar',
    fmaId: 'FMA55694',
    role: 'tooth',
    fdi: '44',
    arch: 'mandibular',
    side: 'right',
    worldCenter: [-1.0297, -0.7396, 0.3365],
    crownAnchor: [-0.9942, -0.1804, 0.5087],
    labelAnchor: [-1.1457, -0.2804, 0.6949],
    rootApexAnchor: [-1.0495, -1.3506, -0.001],
    rawBounds: {
      min: [-0.5284, -1.1355, 0.4109],
      max: [-0.3297, -0.5725, 0.7645],
      size: [0.1986, 0.563, 0.3537],
    },
  },
  {
    nodeName: 'lower-right-second-premolar',
    fmaId: 'FMA55695',
    role: 'tooth',
    fdi: '45',
    arch: 'mandibular',
    side: 'right',
    worldCenter: [-1.2181, -0.691, -0.0512],
    crownAnchor: [-1.18, -0.1017, 0.093],
    labelAnchor: [-1.3781, -0.2017, 0.2285],
    rootApexAnchor: [-1.317, -1.3366, -0.3893],
    rawBounds: {
      min: [-0.609, -1.1257, 0.2596],
      max: [-0.4061, -0.5418, 0.5927],
      size: [0.2029, 0.584, 0.3331],
    },
  },
  {
    nodeName: 'lower-right-first-molar',
    fmaId: 'FMA55705',
    role: 'tooth',
    fdi: '46',
    arch: 'mandibular',
    side: 'right',
    worldCenter: [-1.395, -0.4012, -0.4993],
    crownAnchor: [-1.3296, 0.0876, -0.4362],
    labelAnchor: [-1.5645, -0.0124, -0.3872],
    rootApexAnchor: [-1.5524, -0.9297, -0.7471],
    rawBounds: {
      min: [-0.7352, -0.9595, 0.0506],
      max: [-0.4273, -0.4665, 0.4284],
      size: [0.3079, 0.493, 0.3778],
    },
  },
  {
    nodeName: 'lower-right-second-molar',
    fmaId: 'FMA55706',
    role: 'tooth',
    fdi: '47',
    arch: 'mandibular',
    side: 'right',
    worldCenter: [-1.6059, -0.1096, -1.2144],
    crownAnchor: [-1.5642, 0.3357, -1.1162],
    labelAnchor: [-1.7967, 0.2357, -1.1759],
    rootApexAnchor: [-1.7511, -0.6278, -1.3683],
    rawBounds: {
      min: [-0.82, -0.825, -0.265],
      max: [-0.5182, -0.358, 0.148],
      size: [0.3018, 0.467, 0.413],
    },
  },
  {
    nodeName: 'upper-gum',
    fmaId: 'FMA59763',
    role: 'upper_gum',
    worldCenter: [-0.001, 0.8972, -0.0083],
    rawBounds: {
      min: [-0.8696, -0.4017, -0.2294],
      max: [0.8687, 0.0578, 1.1175],
      size: [1.7383, 0.4595, 1.347],
    },
  },
  {
    nodeName: 'lower-gum',
    fmaId: 'FMA59764',
    role: 'lower_gum',
    worldCenter: [-0.0012, -0.2116, -0.4184],
    rawBounds: {
      min: [-0.9421, -1.084, -0.3952],
      max: [0.9411, -0.184, 0.9415],
      size: [1.8832, 0.9, 1.3366],
    },
  },
  {
    nodeName: 'right-maxilla',
    fmaId: 'FMA53649',
    role: 'right_maxilla',
    side: 'right',
    worldCenter: [-1.3971, 2.5808, 0.1116],
    rawBounds: {
      min: [-1.1741, -0.3375, -0.1892],
      max: [0.0099, 1.3965, 1.1772],
      size: [1.184, 1.734, 1.3664],
    },
  },
  {
    nodeName: 'left-maxilla',
    fmaId: 'FMA53650',
    role: 'left_maxilla',
    side: 'left',
    worldCenter: [1.3206, 2.579, 0.0003],
    rawBounds: {
      min: [-0.0606, -0.3375, -0.2532],
      max: [1.161, 1.395, 1.1485],
      size: [1.2216, 1.7325, 1.4016],
    },
  },
  {
    nodeName: 'mandible',
    fmaId: 'FMA52748',
    role: 'mandible',
    worldCenter: [0, 0.4925, -1.3799],
    rawBounds: {
      min: [-1.33, -1.3965, -1.1772],
      max: [1.33, 0.7153, 0.9223],
      size: [2.66, 2.1118, 2.0995],
    },
  },
];

export const BODYPARTS3D_BY_NODE_NAME: ReadonlyMap<string, BodyParts3DStructureEntry> = new Map(
  BODYPARTS3D_STRUCTURES.map((entry) => [entry.nodeName, entry]),
);

const TOOTH_ENTRIES = BODYPARTS3D_STRUCTURES.filter(
  (entry): entry is BodyParts3DStructureEntry & { fdi: string } =>
    entry.role === 'tooth' && typeof entry.fdi === 'string',
);

export const BODYPARTS3D_TOOTH_BY_FDI: ReadonlyMap<string, BodyParts3DStructureEntry> = new Map(
  TOOTH_ENTRIES.map((entry) => [entry.fdi, entry]),
);

export const BODYPARTS3D_PERMANENT_FDIS: ReadonlySet<string> = new Set(
  TOOTH_ENTRIES.map((entry) => entry.fdi),
);

const SORTED_NODE_NAMES_DESC = [...BODYPARTS3D_BY_NODE_NAME.keys()].sort(
  (a, b) => b.length - a.length,
);

export function getBodyParts3DStructure(
  nodeName: string,
): BodyParts3DStructureEntry | undefined {
  return BODYPARTS3D_BY_NODE_NAME.get(nodeName);
}

export function getBodyParts3DToothByFdi(
  fdi: string,
): BodyParts3DStructureEntry | undefined {
  return BODYPARTS3D_TOOTH_BY_FDI.get(fdi);
}

/**
 * Classifies a GLTF node or Three.js child mesh name (including `_primitive_0` or `_1`
 * suffixes generated by Three.js GLTFLoader) back to its BodyParts3D structure entry.
 */
export function classifyBodyParts3DMeshName(
  name: string,
): BodyParts3DStructureEntry | undefined {
  if (!name) return undefined;

  const exact = BODYPARTS3D_BY_NODE_NAME.get(name);
  if (exact) return exact;

  const trimmed = name.trim();
  const trimmedExact = BODYPARTS3D_BY_NODE_NAME.get(trimmed);
  if (trimmedExact) return trimmedExact;

  const stripped = trimmed
    .replace(/(_primitive_?\d*|_\d+|\.\d+)+$/i, '')
    .trim();
  if (stripped && stripped !== trimmed) {
    const strippedMatch = BODYPARTS3D_BY_NODE_NAME.get(stripped);
    if (strippedMatch) return strippedMatch;
  }

  for (const nodeName of SORTED_NODE_NAMES_DESC) {
    if (
      trimmed.startsWith(`${nodeName}_`) ||
      trimmed.startsWith(`${nodeName}.`) ||
      trimmed.startsWith(`${nodeName}-primitive`) ||
      trimmed.startsWith(`${nodeName} `)
    ) {
      return BODYPARTS3D_BY_NODE_NAME.get(nodeName);
    }
  }

  return undefined;
}

/**
 * Computes the world-space placement for complementary University of Dundee third molars
 * (`18, 28, 38, 48`) behind the calibrated BodyParts3D second molars (`17, 27, 37, 47`)
 * without mesiodistal collision.
 */
export function getThirdMolarAnchorPose(fdi: '18' | '28' | '38' | '48'): {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  mirrorX: boolean;
} {
  const isUpper = fdi === '18' || fdi === '28';
  const isRight = fdi === '18' || fdi === '48';
  const adjacentFdi = fdi === '18' ? '17' : fdi === '28' ? '27' : fdi === '38' ? '37' : '47';
  const adjacent = BODYPARTS3D_TOOTH_BY_FDI.get(adjacentFdi)!;
  const signX = isRight ? -1 : 1;

  if (isUpper) {
    return {
      position: [
        Math.round((adjacent.worldCenter[0] + signX * 0.04) * 10000) / 10000,
        Math.round((adjacent.worldCenter[1] + 0.14) * 10000) / 10000,
        Math.round((adjacent.worldCenter[2] - 0.64) * 10000) / 10000,
      ],
      rotation: [0.1, isRight ? 0.06 : -0.06, 0],
      scale: 1.18,
      mirrorX: isRight,
    };
  }

  return {
    position: [
      Math.round((adjacent.worldCenter[0] + signX * 0.08) * 10000) / 10000,
      Math.round((adjacent.worldCenter[1] + 0.16) * 10000) / 10000,
      Math.round((adjacent.worldCenter[2] - 0.72) * 10000) / 10000,
    ],
    rotation: [-0.14, isRight ? 0.08 : -0.08, 0],
    scale: 1.1,
    mirrorX: isRight,
  };
}
