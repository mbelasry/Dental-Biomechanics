import type { DualTerm } from '../engine/types';

export const atlasEn = {
  title: {
    academic: 'Dental Atlas & Nomenclature',
    patient: 'Interactive Tooth Map',
  } satisfies DualTerm,
  badge: {
    academic: '32 Permanent Teeth · ISO 3950 / ADA / Palmer',
    patient: 'Upper & Lower Arches · Click Any Tooth',
  } satisfies DualTerm,
  primaryBadge: {
    academic: '20 Primary Teeth · ISO 3950 / ADA / Palmer',
    patient: '20 Baby Teeth · Click Any Tooth',
  } satisfies DualTerm,
  dentitionLabel: {
    academic: 'Dentition',
    patient: 'Tooth Set',
  } satisfies DualTerm,
  dentitionOptions: {
    permanent: {
      academic: 'Permanent (32)',
      patient: 'Adult (32)',
    } satisfies DualTerm,
    primary: {
      academic: 'Primary (20)',
      patient: 'Baby (20)',
    } satisfies DualTerm,
  },
  nomenclatureLabel: {
    academic: 'Numbering System',
    patient: 'Tooth Numbering',
  } satisfies DualTerm,
  searchPlaceholder: {
    academic: 'Jump to tooth (e.g. 16, #19, 55, A, canine)…',
    patient: 'Find a tooth (e.g. 16, #19, A, baby, canine)…',
  } satisfies DualTerm,
  noSearchResults: 'No matching tooth',
  systems: {
    fdi: 'FDI',
    universal: 'Universal',
    palmer: 'Palmer',
  },
  archLabels: {
    maxillary: {
      academic: 'Maxillary Arch (Upper)',
      patient: 'Upper Teeth',
    } satisfies DualTerm,
    mandibular: {
      academic: 'Mandibular Arch (Lower)',
      patient: 'Lower Teeth',
    } satisfies DualTerm,
    right: {
      academic: 'Patient Right',
      patient: 'Right Side',
    } satisfies DualTerm,
    left: {
      academic: 'Patient Left',
      patient: 'Left Side',
    } satisfies DualTerm,
  },
  quadrants: {
    q1: 'Q1 · Upper Right',
    q2: 'Q2 · Upper Left',
    q3: 'Q3 · Lower Left',
    q4: 'Q4 · Lower Right',
  },
  primaryQuadrants: {
    q5: 'Q5 · Upper Right',
    q6: 'Q6 · Upper Left',
    q7: 'Q7 · Lower Left',
    q8: 'Q8 · Lower Right',
  },
  inspector: {
    selectedTooth: {
      academic: 'Selected Specimen',
      patient: 'Selected Tooth',
    } satisfies DualTerm,
    fdi: 'FDI (ISO 3950)',
    universal: 'Universal (ADA)',
    palmer: 'Palmer Notation',
    crownLength: {
      academic: 'Crown Length',
      patient: 'Visible Height',
    } satisfies DualTerm,
    rootLength: {
      academic: 'Root Length',
      patient: 'Root Depth',
    } satisfies DualTerm,
    roots: {
      academic: 'Roots',
      patient: 'Roots',
    } satisfies DualTerm,
    canals: {
      academic: 'Root Canals',
      patient: 'Nerve Canals',
    } satisfies DualTerm,
    eruption: {
      academic: 'Eruption Age',
      patient: 'Age Grown In',
    } satisfies DualTerm,
    yearsSuffix: 'yrs',
    simulateInBracket: {
      academic: 'Simulate in Bracket Live',
      patient: 'Test Forces on This Tooth',
    } satisfies DualTerm,
    notBracketCompatible: {
      academic: 'Bracket Live currently models maxillary anterior and first premolar teeth (11–14, 21–24).',
      patient: 'Force simulation is currently available for upper front and first small back teeth.',
    } satisfies DualTerm,
    functionLabel: {
      academic: 'Biomechanical Function',
      patient: 'What This Tooth Does',
    } satisfies DualTerm,
    latinLabel: {
      academic: 'Terminologia Anatomica',
      patient: 'Anatomical Name',
    } satisfies DualTerm,
    classLabels: {
      incisor: {
        academic: 'Incisor',
        patient: 'Cutting Tooth',
      } satisfies DualTerm,
      canine: {
        academic: 'Canine',
        patient: 'Eye Tooth',
      } satisfies DualTerm,
      premolar: {
        academic: 'Premolar',
        patient: 'Small Back Tooth',
      } satisfies DualTerm,
      molar: {
        academic: 'Molar',
        patient: 'Grinding Tooth',
      } satisfies DualTerm,
    },
    rootAnatomyTitle: {
      academic: 'Root & Canal Morphology',
      patient: 'Root Shape Below Gum',
    } satisfies DualTerm,
    occlusalAnatomyTitle: {
      academic: 'Occlusal Cusp & Fossa Map',
      patient: 'Chewing Surface & Bumps',
    } satisfies DualTerm,
    cusps: {
      academic: 'Cusps',
      patient: 'Bumps',
    } satisfies DualTerm,
    fossae: {
      academic: 'Fossae',
      patient: 'Pits',
    } satisfies DualTerm,
    ridgesLabel: {
      academic: 'Ridges & Landmarks',
      patient: 'Surface Ridges',
    } satisfies DualTerm,
    noCuspsLabel: {
      academic: 'Incisal edge (0 cusps)',
      patient: 'Flat cutting edge',
    } satisfies DualTerm,
    primaryBracketNote: {
      academic: 'Simulates representative permanent homologue',
      patient: 'Tests forces on matching adult tooth',
    } satisfies DualTerm,
    dentitionTag: {
      permanent: {
        academic: 'Permanent',
        patient: 'Adult',
      } satisfies DualTerm,
      primary: {
        academic: 'Primary',
        patient: 'Baby',
      } satisfies DualTerm,
    },
  },
  bookmarks: {
    fullArch: 'Full Arch',
    upper: 'Maxillary',
    lower: 'Mandibular',
    selected: 'Selected',
  },
};

export type AtlasDictionary = typeof atlasEn;
