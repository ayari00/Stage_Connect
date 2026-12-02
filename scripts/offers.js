"use strict";

// Données de démonstration utilisées par l’accueil, le catalogue et les fiches.
window.stageConnectOffers = [
  {
    id: "pfe-data",
    title: "PFE — Analyse prédictive des ventes",
    company: "DataPulse",
    domain: "Data & IA",
    location: "Sousse",
    duration: 6,
    deadline: "2026-12-20",
    type: "PFE",
    description:
      "Concevez un modèle de prévision des ventes à partir de données historiques et transformez les résultats en indicateurs utiles aux équipes métier.",
    missions: [
      "Explorer et préparer des jeux de données de vente.",
      "Comparer plusieurs modèles de prévision et mesurer leurs performances.",
      "Présenter les résultats dans un tableau de bord interactif."
    ],
    skills: ["Python", "Pandas", "Machine learning", "Data visualisation"]
  },
  {
    id: "dev-web",
    title: "Stage — Développement web full-stack",
    company: "PixelForge",
    domain: "Développement web",
    location: "Tunis",
    duration: 4,
    deadline: "2026-12-18",
    type: "Stage",
    description:
      "Participez à la création d’une plateforme web destinée à simplifier la gestion des services numériques de l’entreprise.",
    missions: [
      "Développer des interfaces accessibles et responsives.",
      "Concevoir et intégrer des API avec l’équipe technique.",
      "Écrire des tests et contribuer aux revues de code."
    ],
    skills: ["JavaScript", "React", "Node.js", "Git"]
  },
  {
    id: "ux-ui",
    title: "Stage — Design UX/UI",
    company: "Studio Nawa",
    domain: "Design & UX",
    location: "Sfax",
    duration: 3,
    deadline: "2026-12-22",
    type: "Stage",
    description:
      "Aidez à rendre les outils numériques plus simples et agréables à utiliser, de la recherche utilisateur jusqu’au prototype final.",
    missions: [
      "Réaliser des entretiens et synthétiser les besoins.",
      "Créer des parcours utilisateurs et prototypes.",
      "Collaborer avec les développeurs pour tester les interfaces."
    ],
    skills: ["Figma", "Prototypage", "Recherche utilisateur", "Design system"]
  },
  {
    id: "cybersec",
    title: "PFE — Sécurité des applications cloud",
    company: "SecureWave",
    domain: "Cybersécurité",
    location: "Tunis",
    duration: 6,
    deadline: "2027-01-08",
    type: "PFE",
    description:
      "Étudiez les bonnes pratiques de sécurisation d’applications cloud et proposez un outil d’aide à la détection des erreurs de configuration.",
    missions: [
      "Établir un état de l’art des risques cloud.",
      "Concevoir un prototype de vérification de configuration.",
      "Documenter des recommandations de sécurité."
    ],
    skills: ["Cloud", "Linux", "Sécurité applicative", "Python"]
  },
  {
    id: "marketing",
    title: "Stage — Marketing digital",
    company: "Comète Studio",
    domain: "Marketing",
    location: "Monastir",
    duration: 3,
    deadline: "2026-12-28",
    type: "Stage",
    description:
      "Contribuez à la stratégie de contenu et à l’analyse des campagnes d’une agence créative en pleine croissance.",
    missions: [
      "Préparer un calendrier éditorial pour les réseaux sociaux.",
      "Suivre les indicateurs des campagnes digitales.",
      "Proposer des optimisations fondées sur les résultats."
    ],
    skills: ["Réseaux sociaux", "Rédaction", "Analytics", "Créativité"]
  },
  {
    id: "mobile",
    title: "Stage — Développement mobile Flutter",
    company: "Kite Mobile",
    domain: "Développement mobile",
    location: "Sousse",
    duration: 4,
    deadline: "2027-01-12",
    type: "Stage",
    description:
      "Rejoignez une petite équipe produit pour améliorer une application mobile dédiée aux services de proximité.",
    missions: [
      "Créer des écrans Flutter à partir de maquettes.",
      "Intégrer des services distants et gérer les états de l’application.",
      "Participer aux tests sur appareils mobiles."
    ],
    skills: ["Flutter", "Dart", "API REST", "Git"]
  },
  {
    id: "iot",
    title: "PFE — Objets connectés et agriculture",
    company: "GreenSense",
    domain: "IoT & systèmes embarqués",
    location: "Nabeul",
    duration: 6,
    deadline: "2027-01-15",
    type: "PFE",
    description:
      "Imaginez un prototype de suivi de paramètres agricoles à l’aide de capteurs et d’une interface de visualisation.",
    missions: [
      "Étudier les capteurs adaptés au contexte agricole.",
      "Réaliser un prototype de collecte de mesures.",
      "Créer une interface de suivi et documenter les essais."
    ],
    skills: ["Arduino", "Électronique", "IoT", "C/C++"]
  },
  {
    id: "finance",
    title: "Stage — Analyse financière",
    company: "Cap Finance",
    domain: "Finance & gestion",
    location: "Tunis",
    duration: 2,
    deadline: "2026-12-30",
    type: "Stage",
    description:
      "Accompagnez l’équipe finance dans l’analyse de données et la préparation de synthèses destinées aux responsables de projets.",
    missions: [
      "Consolider des données financières sous tableur.",
      "Participer à la préparation de rapports périodiques.",
      "Contribuer à l’amélioration d’outils de suivi."
    ],
    skills: ["Excel", "Analyse", "Rigueur", "Communication"]
  },
  {
    id: "devops",
    title: "PFE — Automatisation des déploiements",
    company: "CloudNest",
    domain: "Cloud & DevOps",
    location: "Sfax",
    duration: 6,
    deadline: "2027-01-20",
    type: "PFE",
    description:
      "Évaluez et mettez en place une chaîne d’intégration continue adaptée aux projets logiciels de l’équipe.",
    missions: [
      "Cartographier le processus actuel de livraison.",
      "Prototyper des pipelines automatisés.",
      "Mesurer la qualité et documenter les améliorations."
    ],
    skills: ["Docker", "CI/CD", "Linux", "Git"]
  },
  {
    id: "bi",
    title: "Stage — Business intelligence",
    company: "Insight Lab",
    domain: "Data & IA",
    location: "Monastir",
    duration: 5,
    deadline: "2027-01-05",
    type: "Stage",
    description:
      "Participez à la mise en valeur des données métier en construisant des rapports clairs pour les équipes opérationnelles.",
    missions: [
      "Identifier les besoins de reporting.",
      "Préparer des modèles de données et des indicateurs.",
      "Créer et tester des tableaux de bord."
    ],
    skills: ["SQL", "Power BI", "Modélisation", "Analyse"]
  },
  {
    id: "qa",
    title: "Stage — Assurance qualité logicielle",
    company: "PixelForge",
    domain: "Développement web",
    location: "Tunis",
    duration: 3,
    deadline: "2027-01-18",
    type: "Stage",
    description:
      "Aidez l’équipe produit à améliorer la qualité de ses livraisons grâce à des scénarios de test et à l’automatisation.",
    missions: [
      "Rédiger des scénarios de tests fonctionnels.",
      "Automatiser des parcours utilisateurs prioritaires.",
      "Partager les anomalies et suivre leur résolution."
    ],
    skills: ["Tests logiciels", "Playwright", "JavaScript", "Méthode"]
  },
  {
    id: "graphic",
    title: "Stage — Création graphique",
    company: "Studio Nawa",
    domain: "Design & UX",
    location: "Sousse",
    duration: 2,
    deadline: "2027-01-25",
    type: "Stage",
    description:
      "Participez à la création de supports visuels cohérents pour des marques et des produits numériques.",
    missions: [
      "Décliner des identités sur plusieurs supports.",
      "Créer des visuels pour le web et les réseaux sociaux.",
      "Organiser et présenter les pistes créatives."
    ],
    skills: ["Illustrator", "Photoshop", "Typographie", "Créativité"]
  }
];
