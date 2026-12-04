const lessons = [
  {
    label: "USB et charge", title: "D’où vient le 3,3 V ?", kind: "Alimentation", box: [114,295,961,512],
    description: "Le port USB-C transporte des données et fournit une alimentation. LDO1 régule la tension issue de l’USB ou de la batterie pour alimenter l’ESP32-S3.",
    parts: [
      ["USB-C · R9 et R11", "Les résistances de 5,1 kΩ sur CC1 et CC2 signalent que la carte reçoit de l’énergie. D+ et D− vont à l’USB natif de l’ESP32-S3."],
      ["T2 · MOSFET P CJ3139K", "La grille (G) commande le canal entre drain (D, côté VBAT) et source (S, côté VBUS). Le canal devient conducteur quand VGS = VG − VS est suffisamment négative. Une fois passant, le canal shunte sa propre diode et réduit la chute de tension.", "https://www.jscj-elec.com/pdf/a52e3fb5e98bfc6fdde0ee42a356095f.pdf"],
      ["Batterie seule · le rôle de R12", "R12 ramène la grille à 0 V. Au démarrage, la diode interne conduit de VBAT vers VBUS et fait monter la source. Par exemple, avec 3,8 V côté batterie et une source momentanément à 3,4 V, VGS vaut −3,4 V. T2 devient passant et VBUS se rapproche de VBAT."],
      ["USB branché · les deux diodes", "D5 alimente le nœud USB, relié à la grille. D4 alimente VBUS, relié à la source. Les deux tensions sont proches, donc VGS est voisine de 0 V et le canal se bloque. La diode interne est alors polarisée en inverse si VBUS dépasse VBAT. La recharge passe par le LP4055A."],
      ["U1 · LDO1", "Le régulateur fournit le rail principal de 3,3 V. Ses condensateurs amortissent les variations de tension locales."],
      ["LP4055A · R3 · JST-PH", "Le chargeur recharge une LiPo 1S séparément du rail 3,3 V. Le schéma indique environ 300 mA avec R3 à 3,3 kΩ. La LED orange signale la charge. La LED rouge indique la présence de la tension USB."]
    ],
    nodes: ["USB-C","Sélection","LDO1","Chargeur","LiPo 1S","ESP32-S3"],
    links: [[0,1],[1,2],[0,3],[3,4],[4,1],[2,5]],
    modes: [
      ["USB + LiPo",[0,1,2,3,5],["5 V","USB prioritaire","3,3 V","charge active","en charge","alimenté"],"L’USB alimente la carte et fournit au chargeur l’énergie nécessaire à la batterie."],
      ["LiPo seule",[4,1,5],["débranché","voie batterie","3,3 V","à l’arrêt","alimente","alimenté"],"La batterie prend le relais. LDO1 continue à fournir le 3,3 V tant que la tension disponible est suffisante."],
      ["USB seul",[0,1,5],["5 V","voie USB","3,3 V","sans batterie","débranchée","alimenté"],"La carte peut fonctionner sans LiPo grâce à l’USB."]
    ]
  },
  {
    label: "Jauge LiPo", title: "Comment la carte estime la charge ?", kind: "Mesure et I²C", box: [1087,295,363,512],
    description: "Le MAX17048 observe la tension de la cellule et estime son état de charge avec un modèle de batterie. L’ESP32-S3 peut lire la tension et le pourcentage par I²C.",
    parts: [
      ["U4 · MAX17048", "La jauge est raccordée à VBAT. Le pourcentage résulte d’une estimation qui tient compte du comportement de la cellule."],
      ["SDA / SCL · GPIO8 / GPIO9", "Les résistances de rappel ramènent ces lignes à 3,3 V quand aucun participant ne les force à zéro."],
      ["ALERT · GPIO2", "La sortie d’alerte permet à la jauge de prévenir le microcontrôleur lorsqu’une condition configurée survient."]
    ],
    nodes: ["Batterie","MAX17048","ESP32-S3"],
    links: [[0,1],[1,2],[1,2,-1]],
    modes: [
      ["Lire la tension",[0,1],["VBAT","3,89 V","3,89 V"],"Exemple de lecture de tension par I²C."],
      ["Lire la charge",[0,1],["VBAT","estime 62 %","62 %"],"Exemple d’estimation de l’état de charge par la jauge."],
      ["Alerte seuil",[0,2],["VBAT","seuil franchi","GPIO2 bas"],"ALERT passe à l’état bas. La flèche inférieure représente la liaison d’alerte de la jauge vers l’ESP32."]
    ]
  },
  {
    label: "Boutons et capteurs", title: "Du bouton et de la lumière au code", kind: "Entrées", box: [1464,295,374,511],
    description: "L’ESP32-S3 reçoit des états logiques et des tensions analogiques. Ces entrées servent au démarrage, à la mesure de lumière et à la détection du 5 V.",
    parts: [
      ["BOOT · GPIO0 / RESET · CHIP_PU", "Les boutons relient leur signal à la masse quand on appuie. Relâcher RESET en maintenant BOOT enfoncé permet d’entrer dans le mode de téléchargement."],
      ["ALS-PT19 · GPIO4", "Le phototransistor laisse passer davantage de courant lorsque la lumière augmente. R17 transforme cette variation en tension que l’ADC peut lire."],
      ["R14 / R15 · GPIO34", "Le pont diviseur est relié au nœud USB après D5. R14 (2 kΩ) et R15 (3,3 kΩ) appliquent environ 62 % de cette tension à GPIO34. Avec 4,7 V après D5, cela donne environ 2,9 V, lu comme un niveau haut. Sur batterie seule, GPIO34 est bas même si VBUS alimente encore la carte."],
      ["R4 et C2", "La résistance rappelle RESET à 3,3 V. Le condensateur introduit un délai à la montée lors de la mise sous tension."]
    ],
    nodes: ["BOOT","RESET","ESP32-S3","Lumière","ALS-PT19","Pont USB"],
    links: [[0,2,-1],[1,2],[3,4],[4,2],[5,2]],
    modes: [
      ["BOOT + RESET",[0,1],["GPIO0 bas","relâché","mode téléchargement","ambiante","GPIO4","GPIO34"],"Au relâchement de RESET, l’ESP32-S3 échantillonne GPIO0. BOOT est encore enfoncé."],
      ["Plus de lumière",[2,3],["relâché","relâché","lit GPIO4","plus forte","tension en hausse","GPIO34"],"Plus de lumière augmente le courant du phototransistor et la tension mesurée sur GPIO4."],
      ["USB branché",[4],["relâché","relâché","5 V détecté","ambiante","GPIO4","tension divisée"],"GPIO34 passe à l’état haut quand l’USB fournit le 5 V. Cette entrée détecte la présence d’alimentation, y compris avec un chargeur sans liaison de données."]
    ]
  },
  {
    label: "LDO2 et LED", title: "Que coupe la veille profonde ?", kind: "Alimentation", box: [1849,295,466,511],
    description: "LDO2 crée un second rail 3,3 V que l’ESP32-S3 peut couper. Il alimente le connecteur STEMMA2 et la LED RGB. LDO1 reste la source du rail principal.",
    parts: [
      ["IC1B · porte ET NL17SV08", "VDD_SPI alimente la porte sur sa broche 5 et arrive aussi sur son entrée 1. GPIO39 (MTCK) arrive sur son entrée 2. Porte alimentée, la sortie (broche 4) passe à 1 si les deux entrées sont hautes. Cette sortie commande EN de U3.", "https://www.onsemi.com/pdf/datasheet/nl17sv08-d.pdf"],
      ["Arrêt automatique en veille", "Quand VDD_SPI disparaît, IC1B perd aussi son alimentation et cesse de piloter EN. Le rappel interne de U3 ramène alors EN au niveau bas, même si GPIO39 était haut avant la veille."],
      ["U3 · LDO2 NCP167", "Ce régulateur linéaire reçoit VBUS sur IN. Quand EN est haut et que la tension disponible est suffisante, OUT fournit 3,3 V à la LED RGB et à STEMMA2. Quand EN est bas, U3 cesse de fournir ce rail.", "https://www.onsemi.com/pdf/datasheet/ncp167-d.pdf"],
      ["WS2812B · GPIO40", "La LED RGB intègre un contrôleur. GPIO40 transmet les données de couleur en série."],
      ["D6 · GPIO13", "La LED bleue dispose d’une commande indépendante et d’une résistance série."]
    ],
    nodes: ["ESP32-S3","Porte ET","LDO2","LED RGB","STEMMA2","LDO1"],
    links: [[0,1],[1,2],[2,3,-1],[2,4,-1],[5,0,-1]],
    modes: [
      ["Carte active",[0,1,2,3,4],["GPIO39 haut","EN haut","3,3 V","alimentée","alimenté","3,3 V"],"La porte ET active LDO2. La LED RGB et le module branché sur STEMMA2 reçoivent le 3,3 V."],
      ["Commande coupée",[4],["GPIO39 bas","EN bas","coupé","éteinte","hors tension","3,3 V"],"GPIO39 désactive les périphériques alimentés par LDO2 pendant que le microcontrôleur reste actif."],
      ["Veille profonde",[4],["deep sleep","EN bas","coupé","éteinte","hors tension","3,3 V"],"Le rail principal reste alimenté. LDO2 coupe l’alimentation du second connecteur et de la LED RGB."]
    ]
  },
  {
    label: "ESP32-S3 et RF", title: "Du programme à l’antenne", kind: "Horloge et radio", box: [114,832,1200,606],
    description: "L’ESP32-S3 exécute le programme et intègre la radio Wi-Fi et Bluetooth à 2,4 GHz. Ses deux cœurs Xtensa LX7 atteignent 240 MHz. Un commutateur RF relie la radio à l’antenne choisie.",
    parts: [
      ["Y1 · quartz", "Le quartz et ses condensateurs fournissent une référence stable pour l’horloge du microcontrôleur."],
      ["Condensateurs de découplage", "Répartis près des broches d’alimentation, ils fournissent localement de l’énergie pendant les appels de courant rapides."],
      ["S1 · GPIO41", "Le commutateur sélectionne l’antenne de la carte par défaut. GPIO41 à l’état haut bascule vers le connecteur u.FL."],
      ["Réseau d’adaptation RF", "Les composants entre la radio, le commutateur et l’antenne adaptent le trajet du signal à haute fréquence."]
    ],
    nodes: ["Quartz","ESP32-S3","Commutateur","Antenne 3D","u.FL",""],
    links: [[0,1],[1,2],[2,3,-1],[2,4,-1]],
    modes: [
      ["Antenne intégrée",[0,1,2],["référence","émission RF","GPIO41 bas","sélectionnée","inactif",""],"L’antenne de la carte émet. En réception, le signal parcourt le même chemin RF en sens inverse."],
      ["Antenne externe",[0,1,3],["référence","émission RF","GPIO41 haut","inactive","sélectionné",""],"Le commutateur dirige la radio vers le connecteur u.FL et l’antenne externe raccordée."],
      ["Horloge seule",[0],["référence","calcul local","radio inactive","inactive","inactif",""],"Le CPU continue à traiter des données lorsque la radio ne transmet pas."]
    ]
  },
  {
    label: "Flash et PSRAM", title: "Où sont stockées les données ?", kind: "Bus mémoire", box: [1334,832,396,606],
    description: "L’ESP32-S3 communique avec deux mémoires externes. Le bus SPI à quatre lignes de données permet de les lire rapidement.",
    parts: [
      ["U5 · Flash 16 Mo", "Mémoire non volatile pour le micrologiciel et le stockage. Le contenu survit à la coupure de l’alimentation."],
      ["U6 · PSRAM 8 Mo", "Mémoire de travail volatile pour des données comme un tampon d’image ou des structures volumineuses."],
      ["SCLK et CS", "L’horloge rythme le transfert. Une ligne de sélection distincte active la mémoire qui doit communiquer."]
    ],
    nodes: ["Flash","ESP32-S3","PSRAM"],
    links: [[0,1],[1,2],[1,2,-1]],
    modes: [
      ["Lire le programme",[0],["CS flash actif","lit le code","inactive"],"La Flash renvoie les données du programme à l’ESP32-S3."],
      ["Écrire un tampon",[1],["inactive","écrit des données","CS PSRAM actif"],"L’ESP32-S3 envoie un tampon dans la PSRAM."],
      ["Relire le tampon",[2],["inactive","lit le tampon","renvoie le tampon"],"La PSRAM renvoie les données tant qu’elle reste alimentée."],
      ["Hors tension",[],["contenu conservé","arrêt","contenu perdu"],"La Flash conserve son contenu. Les données de travail en PSRAM disparaissent."]
    ]
  },
  {
    label: "STEMMA QT", title: "Deux ports I²C, deux alimentations", kind: "Alimentation et I²C", box: [1746,832,238,440],
    description: "Chaque connecteur fournit quatre liaisons au module externe. SDA transporte les données, SCL cadence l’échange, VCC alimente et GND sert de référence commune.",
    parts: [
      ["STEMMA1 · LDO1", "Utilise GPIO8 (SDA) et GPIO9 (SCL). Ce bus est partagé avec la jauge MAX17048."],
      ["STEMMA2 · LDO2", "Utilise GPIO16 (SDA) et GPIO15 (SCL). L’alimentation du module est coupée quand LDO2 est désactivé."],
      ["Adresse I²C", "Le contrôleur envoie une adresse pour choisir le périphérique avec lequel il veut communiquer."]
    ],
    nodes: ["LDO1","STEMMA1","Bus I²C 1","LDO2","STEMMA2","Bus I²C 2"],
    links: [[0,1],[2,1],[3,4],[5,4]],
    modes: [
      ["Échanger sur le port 1",[0,1,2],["3,3 V","alimenté","GPIO8/9","3,3 V","alimenté","GPIO15/16"],"Le bus 1 permet de communiquer avec les périphériques de STEMMA1 et avec la jauge de batterie."],
      ["Échanger sur le port 2",[0,2,3],["3,3 V","alimenté","GPIO8/9","3,3 V","alimenté","GPIO15/16"],"Le second bus peut piloter un module alimenté par LDO2."],
      ["Couper le port 2",[0],["3,3 V","alimenté","au repos","coupé","hors tension","au repos"],"Couper LDO2 retire le 3,3 V de STEMMA2. Le module sur STEMMA1 conserve son alimentation."]
    ]
  },
  {
    label: "Broches Feather", title: "Relier la carte au monde extérieur", kind: "Entrées-sorties", box: [1994,832,322,440],
    description: "Les rangées de broches donnent accès aux signaux utiles pour une plaque d’essai, des modules ou une FeatherWing.",
    parts: [
      ["GPIO · logique 3,3 V", "Certaines broches disposent d’un convertisseur analogique, du tactile ou de fonctions de bus. Vérifiez le brochage avant de câbler."],
      ["UART et SPI", "TX/RX forment une liaison série. En SPI, SCK cadence les échanges, MOSI envoie les données et MISO les reçoit."],
      ["Rails et commandes", "GND est la référence commune. VBAT donne accès au rail batterie, 3V3 au rail principal. LDO2 OUT est une sortie. EN agit sur le régulateur principal."]
    ],
    nodes: ["Entrée capteur","ESP32-S3","Sortie GPIO","Module SPI","Bus SPI","GND"],
    links: [[0,1],[1,2],[1,4],[4,3],[2,5]],
    modes: [
      ["Lire une entrée",[0],["tension","lecture ADC","au repos","au repos","inactif","commun"],"Une entrée compatible ADC convertit la tension du capteur en valeur numérique."],
      ["Commander une sortie",[1],["au repos","sortie haute","3,3 V logique","au repos","inactif","commun"],"Le microcontrôleur place une broche au niveau haut. Le niveau du signal est défini par rapport à GND."],
      ["Parler en SPI",[2,3],["au repos","contrôleur","au repos","périphérique","SCK + MOSI","commun"],"Exemple d’envoi SPI. Le contrôleur sélectionne le module avec CS et cadence les données envoyées sur MOSI."]
    ]
  }
];


const byId = id => document.getElementById(id);
const svg = byId("flow");
const ns = "http://www.w3.org/2000/svg";
const tabs = [];
const hotspots = [];
let selected = 0;

function element(name, attrs, value) {
  const item = document.createElementNS(ns, name);
  for (const [key, val] of Object.entries(attrs)) item.setAttribute(key, val);
  if (value !== undefined) item.textContent = value;
  return item;
}

function route([from, to, lane], positions) {
  const [x, y] = positions[from];
  const [u, v] = positions[to];
  if (y === v && lane !== undefined) {
    const edge = y + lane * 34;
    const bend = y + lane * 59;
    return ['M',x,edge,'V',bend,'H',u,'V',edge].join(' ');
  }
  if (y === v) {
    const sign = Math.sign(u - x);
    return ['M',x + 89 * sign,y,'H',u - 89 * sign].join(' ');
  }
  const sign = Math.sign(v - y);
  const mid = (y + v) / 2 + (lane ?? 0) * 10;
  return ['M',x,y + 34 * sign,'V',mid,'H',u,'V',v - 34 * sign].join(' ');
}

function showMode(index) {
  const lesson = lessons[selected];
  const [label, active, values, commentary] = lesson.modes[index];
  const defs = element("defs", {});
  for (const [id, fill] of [["inactive", "#718084"], ["signal", "#174f91"], ["supply", "#99540a"]]) {
    const marker = element("marker", { id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto" });
    marker.append(element("path", { d: "M 0 0 L 10 5 L 0 10 z", fill }));
    defs.append(marker);
  }
  svg.replaceChildren(element("title", { id: "flow-title" }, label + ". " + commentary), defs);

  const positions = lesson.nodes.map((_, i) => [110 + i % 3 * 210, lesson.nodes.length === 3 ? 140 : i < 3 ? 76 : 208]);
  const activeNodes = new Set();
  const wires = [];
  const pulses = [];
  lesson.links.forEach((link, i) => {
    const d = route(link, positions);
    const live = active.includes(i);
    const power = selected === 0 || (selected === 3 && i > 1) || (selected === 6 && i % 2 === 0);
    const color = live ? (power ? "supply" : "signal") : "inactive";
    wires.push(element("path", { d, class: "wire" + (live ? " live" : "") + (power ? " power" : ""), "marker-end": "url(#" + color + ")" }));
    if (live) {
      activeNodes.add(link[0]);
      activeNodes.add(link[1]);
      pulses.push(element("path", { d, class: power ? "pulse power" : "pulse" }));
    }
  });
  svg.append(...wires, ...pulses);
  lesson.nodes.forEach((name, i) => {
    if (!name) return;
    const [x, y] = positions[i];
    const group = element("g", { class: activeNodes.has(i) ? "node active" : "node", transform: "translate(" + x + " " + y + ")" });
    group.append(
      element("rect", { x: -88, y: -33, width: 176, height: 66, rx: 9 }),
      element("text", { "text-anchor": "middle", y: -4 }, name),
      element("text", { "text-anchor": "middle", y: 17, class: "value" }, values[i])
    );
    svg.append(group);
  });
  Array.from(byId("controls").children).forEach((item, i) => item.setAttribute("aria-pressed", i === index));
  renderSchematic(selected, index, lesson, element);
}

function button(label, onClick) {
  const item = document.createElement("button");
  item.type = "button";
  item.textContent = label;
  item.addEventListener("click", onClick);
  return item;
}

function showLesson(index) {
  selected = index;
  const lesson = lessons[index];
  tabs.forEach((tab, i) => tab.setAttribute("aria-pressed", i === index));
  hotspots.forEach((spot, i) => {
    if (i === index) spot.setAttribute("aria-current", "true");
    else spot.removeAttribute("aria-current");
  });
  byId("topic").textContent = lesson.title;
  byId("description").textContent = lesson.description;
  byId("kind").textContent = lesson.kind;
  byId("parts").replaceChildren(...lesson.parts.flatMap(([label, explanation, datasheet]) => {
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = label;
    detail.textContent = explanation;
    if (datasheet) {
      const link = document.createElement("a");
      link.href = datasheet;
      link.textContent = "Fiche technique (PDF)";
      link.setAttribute("aria-label", "Fiche technique (PDF) · " + label);
      detail.append(document.createElement("br"), link);
    }
    return [term, detail];
  }));
  byId("controls").replaceChildren(...lesson.modes.map(([label], i) => button(label, () => showMode(i))));
  showMode(0);
}

lessons.forEach((lesson, i) => {
  const tab = button(lesson.label, () => showLesson(i));
  tabs.push(tab);
  byId("sections").append(tab);

  const spot = document.createElement("a");
  spot.href = "#sections";
  spot.title = lesson.label;
  spot.setAttribute("aria-label", "Explorer " + lesson.label);
  const [x, y, w, h] = lesson.box;
  Object.assign(spot.style, { left: x / 24 + "%", top: y / 16.97 + "%", width: w / 24 + "%", height: h / 16.97 + "%" });
  spot.addEventListener("click", event => {
    event.preventDefault();
    showLesson(i);
    tab.focus();
  });
  hotspots.push(spot);
  byId("map").append(spot);
});

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const pause = byId("pause");

function setPaused(paused) {
  document.querySelector(".lab").classList.toggle("paused", paused);
  pause.setAttribute("aria-pressed", paused);
  pause.textContent = paused ? "Animer" : "Pause";
}

pause.addEventListener("click", () => {
  const resume = pause.getAttribute("aria-pressed") === "true";
  document.querySelector(".lab").classList.toggle("allow-motion", resume);
  setPaused(!resume);
});
motion.addEventListener("change", event => {
  document.querySelector(".lab").classList.remove("allow-motion");
  setPaused(event.matches);
});
setPaused(motion.matches);
showLesson(0);



