const usbTracks = {
  usb: "M96 97H139 M189 344H314V235H370H400V154H530",
  battery: "M370 119V234H400V154H530",
  gate: "M314 235V177H344",
  pullDown: "M344 177H219V243",
  output: "M619 154H676V132",
  charge: "M313 344H573H691H755V316"
};
const ldoTracks = {
  supply: "M188 126H262",
  spi: "M29 227H95 M59 227V184H137V213",
  gpio: "M29 256H95",
  enable: "M182 242H233V140H262",
  output: "M349 126H416 M326 293V363"
};

const schematicModes = {
  0: [
    {
      power: [usbTracks.usb, usbTracks.output, usbTracks.charge],
      signal: [usbTracks.gate],
      stopped: ["M370 120V148"],
      marks: [[365,169,32],[592,377,63]],
      values: ["Grille proche de la source", "T2 bloqué", "D4 conduit", "Charge LiPo active"],
      text: "Le 5 V USB arrive d’abord sur USB_P. D5 alimente le net USB, qui remonte la grille de T2. D4 alimente le nœud VBUS côté source de T2. Sur ce dessin, VBUS désigne le rail après la sélection de source. La grille du MOSFET P n’est donc plus assez basse par rapport à sa source pour qu’il conduise. Le chargeur LP4055A recharge séparément la LiPo."
    },
    {
      power: [usbTracks.battery, usbTracks.output],
      signal: [usbTracks.pullDown],
      stopped: ["M312 235H352"],
      marks: [[271,177,22],[365,169,32]],
      values: ["R12 tire la grille à 0 V", "VGS négatif", "T2 passant", "D4 bloquée"],
      text: "Sans USB, R12 ramène la grille de T2 à la masse. La diode interne du MOSFET laisse d’abord monter le nœud VBUS depuis VBAT. La source est alors plus haute que la grille. VGS est la tension de grille moins celle de la source. Une fois assez négative, elle ouvre le canal de T2, qui alimente LDO1 avec une faible chute de tension. D4 bloque le retour vers l’USB."
    },
    {
      power: [usbTracks.usb, usbTracks.output],
      signal: [usbTracks.gate],
      stopped: ["M370 120V148"],
      marks: [[365,169,32]],
      values: ["T2 bloqué", "D4 conduit", "LDO1 actif", "LiPo absente"],
      text: "Comme avec une batterie branchée, D4 fournit l’énergie à LDO1 et la présence de l’USB maintient T2 bloqué. La carte fonctionne sur l’USB. Aucun accumulateur n’est raccordé au chargeur."
    }
  ],
  3: [
    {
      power: [ldoTracks.supply, ldoTracks.output],
      signal: [ldoTracks.spi, ldoTracks.gpio, ldoTracks.enable],
      marks: [[132,241,47],[303,148,58]],
      values: ["VDD_SPI haut", "GPIO39 haut", "EN haut", "3V3_2 actif"],
      text: "Les deux entrées de la porte ET IC1B sont hautes. Sa sortie met EN de U3 à l’état haut. U3 régule VBUS pour produire 3V3_2, qui alimente la LED RGB et STEMMA2."
    },
    {
      power: [ldoTracks.supply],
      signal: [ldoTracks.spi],
      stopped: [ldoTracks.gpio, ldoTracks.enable, ldoTracks.output],
      marks: [[131,241,47]],
      values: ["VDD_SPI haut", "GPIO39 bas", "EN bas", "3V3_2 coupé"],
      text: "Le programme met GPIO39 à zéro, repéré MTCK sur ce schéma. Une seule entrée basse suffit pour faire tomber la sortie de la porte ET. U3 a encore sa tension d’entrée, mais EN bas coupe son rail de sortie."
    },
    {
      power: [ldoTracks.supply],
      stopped: [ldoTracks.spi, ldoTracks.enable, ldoTracks.output],
      marks: [[58,227,22],[132,241,47],[303,148,58]],
      values: ["IC1B hors tension", "GPIO39 indifférent", "EN bas", "3V3_2 coupé"],
      text: "En veille profonde, VDD_SPI disparaît. Il alimentait aussi IC1B par la broche 5. La porte cesse de piloter EN, et le rappel interne du NCP167 ramène EN à zéro. LDO2 cesse de fournir 3V3_2 automatiquement. LDO1 reste alimenté tant que l’USB ou la batterie fournit l’énergie."
    }
  ]
};

const schematicFocus = {
  1: [
    [[328,152,20],[116,240,26]],
    [[190,194,61],[116,240,26]],
    [[266,203,25]]
  ],
  2: [
    [[219,159,38],[291,162,36]],
    [[177,354,39]],
    [[67,390,39]]
  ],
  4: [
    [[130,487,47],[918,234,61],[372,226,52],[43,157,31]],
    [[918,234,61],[372,226,52],[205,282,23]],
    [[130,487,47],[899,270,79]]
  ],
  5: [
    [[160,195,74]],
    [[160,404,74]],
    [[160,404,74]],
    [[160,195,74],[160,404,74]]
  ],
  6: [
    [[74,372,45]],
    [[74,174,45]],
    [[74,174,45],[74,372,45]]
  ],
  7: [
    [[122,170,26]],
    [[220,136,28]],
    [[125,255,31]]
  ]
};

const usbGateExamples = {
  usb: {
    gate: 4.7, source: 4.7, state: "Canal bloqué.",
    why: "D5 fait monter la grille et D4 fait monter la source presque au même niveau. Avec G et S à 4,7 V, le canal est bloqué. La diode interne va de la LiPo (drain à 3,8 V) vers la carte (source à 4,7 V). Elle est bloquée aussi, car le côté carte est plus haut. La LiPo peut être rechargée par le chargeur dédié."
  },
  battery: {
    gate: 0, source: 3.8, state: "Canal passant.",
    why: "R12 garde la grille à 0 V. La diode interne fait d’abord monter la source. Elle devient plus haute que la grille, le canal conduit et la LiPo alimente la carte par T2."
  }
};

function renderMosfetGuide(block, index) {
  const guide = document.getElementById("mosfet-guide");
  if (!guide) return;
  guide.hidden = block !== 0;
  if (guide.hidden) return;
  const { gate, source, state, why } = index === 1 ? usbGateExamples.battery : usbGateExamples.usb;
  const drain = index === 2 ? null : 3.8;
  const voltage = value => String(Math.round(value * 10) / 10).replace(".", ",").replace("-", "−") + " V";
  document.getElementById("mosfet-gate").textContent = voltage(gate);
  document.getElementById("mosfet-source").textContent = voltage(source);
  document.getElementById("mosfet-gate-bar").style.width = gate * 20 + "%";
  document.getElementById("mosfet-source-bar").style.width = source * 20 + "%";
  const drainValue = document.getElementById("mosfet-drain");
  if (drainValue) {
    drainValue.textContent = drain === null ? "LiPo absente" : voltage(drain);
    document.getElementById("mosfet-drain-track").style.visibility = drain === null ? "hidden" : "visible";
    document.getElementById("mosfet-drain-bar").style.width = (drain ?? 0) * 20 + "%";
  }
  document.getElementById("mosfet-vgs").textContent = voltage(gate - source);
  document.getElementById("mosfet-state").textContent = state;
  document.getElementById("mosfet-why").textContent = index === 2
    ? "D5 et D4 font monter la grille et la source presque au même niveau. T2 se bloque et l’USB alimente seul la carte par D4."
    : why;
}

function renderSchematic(block, index, lesson, element) {
  renderMosfetGuide(block, index);
  const schematic = document.getElementById("schematic");
  const readings = document.getElementById("readings");
  const [x, y, width, height] = lesson.box;
  const [label, , , description] = lesson.modes[index];
  const mode = schematicModes[block]?.[index];
  const commentary = mode?.text ?? description;
  const marks = mode?.marks ?? schematicFocus[block][index];
  const title = element("title", { id: "schematic-title" }, lesson.label + " · " + label);
  const original = element("image", { href: "schema.png", width: 2400, height: 1697, x: -x, y: -y, class: "original" });
  schematic.dataset.block = block;
  schematic.setAttribute("viewBox", [0, 0, width, height].join(" "));
  schematic.setAttribute("width", width);
  schematic.setAttribute("height", height);
  schematic.replaceChildren(title, original);

  const tracks = [
    ["power", mode?.power],
    ["signal", mode?.signal],
    ["stopped", mode?.stopped]
  ];
  for (const [type, paths] of tracks) {
    for (const d of paths ?? []) {
      schematic.append(element("path", { d, class: "trace " + type }));
      if (type !== "stopped") schematic.append(element("path", { d, class: "travelling " + type }));
    }
  }
  for (const [cx, cy, r] of marks) {
    schematic.append(element("circle", { cx, cy, r, class: "focus-ring" }));
  }

  readings.replaceChildren(...(mode?.values ?? []).map(value => {
    const chip = document.createElement("span");
    chip.textContent = value;
    return chip;
  }));
  document.getElementById("status").textContent = commentary;
}

