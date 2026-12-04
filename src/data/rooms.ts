
export interface Room {
  id: string;
  name: string;
  year: number;
  category: string;
  title: string;
  description: string;
  impact: string;
  color: string;
  source: string;
}

export const rooms: Room[] = [
  {
    id: "mobilis",
    name: "MOBILIS",
    year: 2007,
    category: "Informatique mobile",
    title: "Le monde dans la poche",
    description:
      "Apple présente le premier iPhone en 2007. Son interface multitactile contribue à transformer notre manière de communiquer, de naviguer sur Internet et d'utiliser des applications.",
    impact:
      "L'informatique devient progressivement une expérience quotidienne, mobile et personnelle.",
    color: "#8BD6F5",
    source:
      "https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/",
  },
  {
    id: "synapsis",
    name: "SYNAPSIS",
    year: 2012,
    category: "Intelligence artificielle",
    title: "Les machines apprennent",
    description:
      "AlexNet démontre l'efficacité des réseaux neuronaux profonds pour la reconnaissance d'images lors de la compétition ImageNet.",
    impact:
      "Cette avancée accélère le développement de la vision par ordinateur et de l'apprentissage profond.",
    color: "#BBA8E8",
    source:
      "https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html",
  },
  {
    id: "orbita",
    name: "ORBITA",
    year: 2015,
    category: "Technologie spatiale",
    title: "L'espace réutilisable",
    description:
      "Le 21 décembre 2015, le premier étage de Falcon 9 revient sur Terre et réussit un atterrissage vertical après avoir participé à une mission orbitale.",
    impact:
      "La récupération des lanceurs ouvre la voie à leur réutilisation et à une réduction potentielle des coûts d'accès à l'espace.",
    color: "#ECAA79",
    source: "https://www.spacex.com/mission/",
  },
  {
    id: "quanta",
    name: "QUANTA",
    year: 2019,
    category: "Informatique quantique",
    title: "Au-delà du bit",
    description:
      "Le processeur quantique Sycamore de Google démontre un avantage de calcul quantique sur une tâche expérimentale spécifique.",
    impact:
      "Cette expérience représente une étape vers de nouvelles formes de calcul, sans signifier que les ordinateurs quantiques surpassent les ordinateurs classiques pour toutes les tâches.",
    color: "#8CDDD0",
    source:
      "https://research.google/pubs/quantum-supremacy-using-a-programmable-superconducting-processor/",
  },
  {
    id: "genesis",
    name: "GENESIS",
    year: 2022,
    category: "IA générative",
    title: "L'intelligence générative",
    description:
      "Le lancement public de ChatGPT, le 30 novembre 2022, démocratise l'interaction avec les modèles de langage par la conversation.",
    impact:
      "L'intelligence artificielle devient un outil accessible pour apprendre, créer, programmer et analyser de l'information.",
    color: "#EAB3CB",
    source: "https://openai.com/index/chatgpt/",
  },
  {
    id: "aegis",
    name: "AEGIS",
    year: 2024,
    category: "Cybersécurité",
    title: "Protéger le futur",
    description:
      "Le NIST publie les premiers standards de cryptographie post-quantique : ML-KEM, ML-DSA et SLH-DSA.",
    impact:
      "Ces mécanismes permettent de préparer la transition vers des communications et des signatures numériques conçues pour résister aux attaques quantiques.",
    color: "#E4C38B",
    source:
      "https://csrc.nist.gov/News/2024/postquantum-cryptography-fips-approved/",
  },
];
