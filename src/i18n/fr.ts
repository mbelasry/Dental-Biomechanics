import type { AppDictionary } from './en';
import { bracketFr } from './bracket.fr';
import { jawFr } from './jaw.fr';
import { occlusionFr } from './occlusion.fr';
import { atlasFr } from './atlas.fr';

export const fr = {
  shell: {
    brand: 'dental.biomech',
    modules: {
      bracket: {
        label: 'Bracket Live',
        subtitle: {
          academic: 'Mécanique orthodontique',
          patient: 'Bagues & os',
        },
      },
      jaw: {
        label: 'Jaw Live',
        subtitle: {
          academic: 'Cinématique ATM',
          patient: 'Articulation mâchoire',
        },
      },
      occlusion: {
        label: 'Occlusion Live',
        subtitle: {
          academic: 'Quint de Hanau',
          patient: 'Équilibre occlusal',
        },
      },
      atlas: {
        label: 'Atlas Live',
        subtitle: {
          academic: 'Nomenclature 32 dents',
          patient: 'Carte dentaire',
        },
      },
    },
    home: {
      eyebrow: 'Biomécanique dentaire interactive',
      headline: {
        academic: 'Spécimens 3D & 2D tactiles pour la biomécanique dentaire et l’intuition clinique.',
        patient: 'Comprenez comment les dents bougent, comment la mâchoire glisse et comment votre occlusion s’équilibre.',
      },
      lead: {
        academic:
          'Quatre modèles sagittaux et occlusaux de précision pour étudiants, internes, enseignants et explications au fauteuil. Manipulez les vecteurs, passez en vue radio et comparez les nomenclatures — 100 % localement.',
        patient:
          'Explorez des coupes claires et interactives des dents, de l’articulation de la mâchoire et de l’occlusion. Zoomez comme sur une carte et observez chaque effet en temps réel — en toute confidentialité.',
      },
      specs: ['100 % local', 'Vues 3D CC BY / SA & 2D', 'Moteur biomécanique pur', 'FDI · Universel · Palmer'],
      openSpecimen: 'Ouvrir le spécimen',
      returnHome: 'Retour à l’accueil',
      cards: {
        bracket: {
          meta: '01 · ORTHODONTIE',
          summary: {
            academic: 'Systèmes de forces, migration apicale du C_res avec perte osseuse, rapport M/F, C_rot et contraintes du LPD.',
            patient: 'Voyez comment les bagues déplacent les dents et comment l’os répartit la pression autour de la racine.',
          },
        },
        jaw: {
          meta: '02 · CINÉMATIQUE ATM',
          summary: {
            academic: 'Rotation puis translation condylienne, claquement réductible, blocage fermé, enveloppe de Posselt et suivi webcam local.',
            patient: 'Observez la charnière de la mâchoire et son disque lors de l’ouverture, d’un clic ou d’un blocage.',
          },
        },
        occlusion: {
          meta: '03 · PROTHÈSE & OCCLUSION',
          summary: {
            academic: 'Quint de Hanau sur articulateur, propulsion, phénomène de Christensen et détection d’interférences postérieures.',
            patient: 'Comprenez comment les dents de devant guident la mâchoire et évitent les contacts parasites à l’arrière.',
          },
        },
        atlas: {
          meta: '04 · ATLAS DENTAIRE',
          summary: {
            academic: 'Odontogramme interactif 32 dents façon carte avec conversion FDI, Universel (ADA) et Palmer et morphologie radiculaire.',
            patient: 'Zoomez sur les 32 dents du haut et du bas, découvrez leur numérotation et la forme de leurs racines.',
          },
        },
      },
      footerAbout: {
        eyebrow: 'À propos de cet atlas',
        title: {
          academic: 'Conçu pour la clarté spatiale en formation dentaire et au fauteuil.',
          patient: 'Pensé pour rendre la mécanique dentaire claire, visuelle et intuitive.',
        },
        columns: [
          {
            heading: {
              academic: 'Public visé',
              patient: 'Pour qui ?',
            },
            body: {
              academic:
                'Étudiants en odontologie, internes en orthodontie et prothèse, enseignants projetant des cas en cours, et praticiens pour l’éducation thérapeutique au fauteuil.',
              patient:
                'Patients souhaitant comprendre leur traitement, étudiants en révision et praticiens expliquant simplement les mouvements dentaires ou articulaires.',
            },
          },
          {
            heading: {
              academic: 'Physique déterministe',
              patient: 'Effets en temps réel',
            },
            body: {
              academic:
                'Chaque migration du C_res, rapport M/F, transition rotation-translation de l’ATM et cale de Christensen est calculée en direct sans animation pré-enregistrée.',
              patient:
                'Chaque flèche de force, ouverture de mâchoire ou glissement occlusal se recalcule instantanément sous votre curseur.',
            },
          },
          {
            heading: {
              academic: '100 % local & sans compte',
              patient: 'Confidentiel sur votre appareil',
            },
            body: {
              academic:
                'Aucune inscription, aucun serveur et aucune télémétrie. Le suivi webcam optionnel de Jaw Live s’exécute intégralement dans votre navigateur.',
              patient:
                'Aucun compte requis et aucune donnée envoyée. Même le mode caméra optionnel reste strictement local dans votre navigateur.',
            },
          },
        ],
      },
      credits: {
        eyebrow: 'Ressources anatomiques libres',
        title: 'Modèles dentaires 3D vérifiés CC BY & CC BY-SA',
        bodyPartsAttribution:
          'Denture & mâchoires 3D : BodyParts3D / Anatomography, © The Database Center for Life Science (DBCLS), licensed under CC BY-SA 2.1 Japan. Adapted by OrganUI.',
        attribution:
          'Modèles dentaires 3D © University of Dundee, School of Dentistry — sous licence Creative Commons Attribution (CC BY 4.0).',
        mandibleAttribution:
          'Mandibule : entrée NIH 3D 3DPX-016800 — sous licence CC BY 4.0.',
        licenseNote:
          'Les modèles 3D embarqués utilisent des licences Creative Commons ouvertes (CC BY-SA 2.1 Japan pour la denture et les mâchoires BodyParts3D ; CC BY 4.0 pour les dents Univ. of Dundee et la mandibule NIH 3D). Aucun actif CC BY-NC, CC BY-NC-SA ou NoAI.',
        viewCredits: 'Voir le registre des licences et crédits',
      },
    },
    viewport: {
      zoomIn: 'Zoom avant',
      zoomOut: 'Zoom arrière',
      zoomReset: '100%',
      resetView: 'Réinitialiser la vue',
      panHint: 'Glisser le fond pour déplacer · Molette pour zoomer',
      gestureHint: 'Glissez les repères ambre · Molette pour zoomer · Glissez le fond pour déplacer',
      dismissHint: 'Masquer l’astuce',
      styleLabel: 'Style visuel',
      layersLabel: 'Calques',
      viewModes: {
        label: 'Mode d’affichage',
        modes: {
          '3d': 'Anatomie 3D',
          '2d': 'Schéma 2D',
          combined: 'Combiné',
        },
        shortModes: {
          '3d': '3D',
          '2d': '2D',
          combined: 'Mixte',
        },
        webglUnavailable: 'WebGL indisponible — bascule automatique vers le schéma 2D',
      },
      styles: {
        specimen: 'Spécimen',
        radiograph: 'Radio X',
        blueprint: 'Schéma',
        focus: 'Vecteurs',
      },
      layers: {
        labels: 'Légendes & repères',
        bone: 'Os alvéolaire',
        softTissue: 'Pulpe / Tissus mous',
        vectors: 'Vecteurs & contraintes',
        grid: 'Grille millimétrée',
        reset: 'Tout afficher',
      },
      bookmarks: {
        bracket: {
          full: 'Dent entière',
          bracket: 'Bracket',
          apex: 'Apex & LPD',
        },
        jaw: {
          full: 'Mâchoire',
          tmj: 'Disque ATM',
          incisors: 'Incisives',
        },
        occlusion: {
          full: 'Articulateur',
          condyle: 'Condyle',
          molars: 'Cale molaire',
        },
      },
    },
    viewer3d: {
      loading: 'Chargement du spécimen anatomique 3D…',
      creditBadge: 'BodyParts3D (CC BY-SA 2.1 JP) · Univ. de Dundee (CC BY)',
      creditShort: 'BodyParts3D · Dundee',
      creditFull:
        'BodyParts3D / Anatomography, © The Database Center for Life Science (DBCLS), licensed under CC BY-SA 2.1 Japan. Adapted by OrganUI. Modèles complémentaires © University of Dundee, School of Dentistry — CC BY 4.0.',
      webglFallbackToast: 'WebGL indisponible — passage en schéma 2D',
      cameraPresetsLabel: 'Vues caméra',
      cameraPresets: {
        frontal: 'Frontal',
        lateral: 'Latéral',
        occlusal: 'Occlusal',
        lingual: 'Lingual',
        reset: 'Réinit.',
      },
      toolsLabel: 'Calques 3D',
      simulatedBadge: 'Simulé',
    },
    terminology: {
      academic: 'Académique',
      patient: 'Patient',
      ariaLabel: 'Mode terminologique',
    },
    language: {
      en: 'EN',
      fr: 'FR',
      ariaLabel: 'Sélecteur de langue',
    },
    actions: {
      challenge: 'Défi',
      share: 'Copier le lien',
      qrCode: 'Code QR',
      sharePatient: 'Partager vue patient',
      copied: 'Lien copié',
      toastCopied: 'Lien du scénario copié',
      toastExported: 'Capture PNG exportée',
      exportPng: 'Exporter PNG',
      fullscreen: 'Plein écran',
      exitFullscreen: 'Quitter le plein écran',
      reset: 'Réinitialiser',
      resetSlider: 'Rétablir la valeur par défaut',
      shortcuts: 'Raccourcis clavier',
      close: 'Fermer',
    },
    shareQrModal: {
      title: 'Partager le scénario clinique',
      subtitle: 'Scannez avec un smartphone ou une tablette pour ouvrir cet état exact instantanément.',
      patientModeToggle: 'Ouvrir en mode Patient',
      openInPatientBadge: 'Vue Patient',
      copyUrl: 'Copier l’URL',
      copied: 'Copié',
      downloadSvg: 'Télécharger SVG',
      close: 'Fermer la fenêtre QR',
      privacyNote: 'Généré 100 % localement dans votre navigateur — aucun envoi serveur.',
    },
    stage: {
      scaleLabel: '10 mm',
      presetsEmpty: 'État par défaut',
      pinReference: 'Épingler réf.',
      unpinReference: 'Retirer réf.',
      referencePinned: 'Référence A épinglée',
    },
    challenges: {
      bannerTitle: {
        academic: 'Défis cliniques',
        patient: 'Testez par vous-même',
      },
      tabQuick: 'Défis rapides (9)',
      tabExam: 'Cas cliniques (24)',
      moduleProgress: 'Module',
      totalProgress: 'Total',
      loadStart: 'Charger l’état initial',
      statusPass: 'Réussi',
      statusInProgress: 'En cours',
      close: 'Fermer les défis',
      exam: {
        student: 'Étudiant',
        resident: 'Interne',
        timerStart: 'Lancer chrono',
        timerStop: 'Arrêter',
        hint: 'Indice',
        showHint: 'Afficher l’indice',
        explanation: 'Explication clinique',
        streak: 'Série',
        bestStreak: 'Record',
        score: 'Score',
        resetProgress: 'Réinitialiser',
        nextCase: 'Suivant',
        prevCase: 'Préc.',
        caseLabel: 'Cas',
        completedLabel: 'Validé',
        loadCase: 'Charger le cas',
        allModulesProgress: 'Total cas',
      },
    },
    pedagogy: {
      clinicalInsight: {
        academic: 'Éclairage clinique',
        patient: 'Ce que cela signifie',
      },
      liveEquations: 'Équations en direct',
      advancedSettings: 'Réglages avancés',
      patientSummaryLabel: 'Résumé simplifié',
    },
    shortcutsModal: {
      title: 'Raccourcis clavier',
      subtitle: 'Navigation rapide et contrôle de précision',
      items: [
        { keys: '1 – 4', desc: 'Changer de module (Bracket, Jaw, Occlusion, Atlas)' },
        { keys: 'H', desc: 'Retour à l’accueil' },
        { keys: '+ / −', desc: 'Zoom avant / arrière sur le spécimen' },
        { keys: '0', desc: 'Recentrer / réinitialiser la caméra' },
        { keys: 'F', desc: 'Plein écran du visualisateur' },
        { keys: 'R', desc: 'Réinitialiser le module actif' },
        { keys: 'Maj + Flèche', desc: 'Réglage fin sur un curseur (pas de 0,1)' },
        { keys: '?', desc: 'Afficher / masquer ce mémo' },
      ],
    },
    disclaimer:
      'Dental Biomechanics Live — Modèle pédagogique interactif pour l’intuition biomécanique — ne constitue pas un dispositif médical de diagnostic ou de mesure. Fonctionne 100 % localement dans votre navigateur.',
  },
  bracket: bracketFr,
  jaw: jawFr,
  occlusion: occlusionFr,
  atlas: atlasFr,
} satisfies AppDictionary;
