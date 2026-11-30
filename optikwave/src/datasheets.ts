// Web datasheets. Labels and values are copied verbatim from the source, including its
// spelling. Where the source looks wrong, the value stays as written and gets a `check`
// note; the datasheet shows it as a review flag for the OptikWave team.
//
// Sources (copies in reference/optikwave/):
//   brochure  OptikWave-UTP-Brochure-v1.3-20260826.pptx, slide numbers given per sheet
//   site      optikwave.com product pages, crawled November 2026

export type Spec = { label: string; value: string | string[]; check?: string }
export type Group = { title: string; specs: Spec[] }
export type Table = { title: string; head: string[]; rows: string[][]; note?: string; check?: string }
export type Port = { id: string; type: string; side: 'in' | 'out' }
export type Diagram =
  | { kind: 'chassis'; u: 1 | 2 | 5; slots: number; extra?: number; airflow: 'front-rear' | 'left-right' }
  | { kind: 'ports'; ports: Port[]; modes: { name: string; from: string; to: string }[] }
  | { kind: 'boards' }

export type Sheet = {
  id: string
  name: string
  kind: 'Chassis' | 'Service boards' | 'Media converter'
  family: string
  img: string
  tagline: string
  summary: string
  figures: { value: string; label: string }[]
  diagram: Diagram
  stage: number // where it sits in the DWDM link (journey step index)
  features?: string[]
  groups: Group[]
  tables?: Table[]
  related: string[]
  source: string
  url?: string
}

// ---------------------------------------------------------------------------------------
// Shared UTP text. [brochure] slides 1, 2 and 5.
const UTP_SUMMARY =
  'The OptikWave UTP Series is a next-generation, high-capacity optical transport platform designed for optical-electrical convergence, space efficiency, flexibility and operational efficiency. It supports all-optical network deployments across access, aggregation, metro, backbone and DCI applications. Its open architecture enables multi-vendor interoperability across both optical and electrical layers, supporting diverse services and deployment scenarios while optimizing TCO in sites with limited space, power and resources.'

const UTP1800_POWER: Spec = { label: 'Power', value: ['1+1 Redundancy:', '–40 to –72 VDC', '100-240 VAC', '180-300 VHDC'], check: 'Slide 7 writes the same range as "180–300 VDC". Confirm VHDC or VDC.' }
const UTP1800_CLIMATE: Spec = { label: 'Temperature and Humidity', value: ['Long Term: 0°C to 40°C, 5% to 85%', 'Short Term: –5°C to 45°C, 5% to 90%'] }
const UTP1800_TRANSPORT: Group = {
  title: 'Services and interfaces',
  specs: [
    {
      label: 'Supported Client Service Types',
      value: [
        'Ethernet services: FE, GE, 10GE (LAN/WAN), 40GE, 100GE, 400GE, etc',
        'SDH services: STM-1, STM-4, STM-16, and STM-64',
        'SONET services: OC-3, OC-12, and OC-48',
        'OTN services: OTU2, OTU2e, and OTU4',
        'SAN services: 8G, 16G, 32G, etc',
        '100G flexE service',
      ],
    },
    { label: 'Supported Client Side Interfaces', value: 'SFP, SFP+, QSFP+, QSFP28, QSFP-DD' },
    { label: 'Supported Line rate', value: '10G, 100G, 200G, 300G, 400G, 800G' },
    { label: 'Supported Line Side Interfaces', value: 'CFP2, SFP+, QSFP+, QSFP28, QSFP-DD, OSFP' },
    { label: 'Wavelength Range', value: '191.3~196.1 THz' },
    { label: 'Supported Network Type', value: 'Point-to-point, chain, star, ring' },
  ],
}
const UTP1800_BOARDS = ['T4QEH', 'T8EH', 'T2QQH', 'T4QH', 'T3QQH-Q', 'T4DH / T2DH', 'M2H10DH', 'M20DH', 'M8X2', 'TWSS09 / 20', 'TFF', 'CTM-W / E']
const UTP1200_POWER: Spec = { label: 'Power', value: ['1+1 Redundancy:', '–38.5 to –72 VDC', '100-260VAC'] }
const UTP1200_MODULES: Group = {
  title: 'Service modules (slide 9)',
  specs: [{ label: 'UTP1200 service modules for compact optical transport', value: ['OTU6H · 40/100GE', 'OLP 1+1', 'OA1 · EDFA', 'OA2 · EDFA', 'RA'] }],
}

// [site] the four media converters share these.
const MC_INTRO =
  'Today’s optical transport demands are constantly changing, however, there are still a mass of network equipment needs to extend its reach in their existing network. Media converter can seamlessly resolve this issue.'
const MC_ENV_I: Group = {
  title: 'Environmental',
  specs: [
    { label: 'EMC', value: 'FCC/CE Class A' },
    { label: 'Safety', value: 'IEC 62368-1' },
    { label: 'ECO', value: 'ROHS & REACH Compliance' },
    { label: 'Operating Temperature Range', value: ['-20°C ~ 70°C (with I-Temp SFP)', '0°C ~ 55°C (with C-Temp SFP)'] },
    { label: 'Storage Temperature Range', value: '-25°C ~75°C' },
    { label: 'Humidity', value: '5%~90%, Non-Condensing' },
  ],
}

export const sheets: Sheet[] = [
  // ------------------------------------------------------------------ chassis
  {
    id: 'utp1800-1u',
    name: 'UTP1800-1U',
    kind: 'Chassis',
    family: 'UTP1800',
    img: 'utp1800-1u',
    tagline: 'Compact coherent transport',
    summary: UTP_SUMMARY,
    figures: [
      { value: '6.4T', label: 'Maximum transmission capacity' },
      { value: '4', label: 'Service slots' },
      { value: '6 kg', label: 'Weight' },
      { value: '454 mm', label: 'Depth' },
    ],
    diagram: { kind: 'chassis', u: 1, slots: 4, airflow: 'front-rear' },
    stage: 1,
    features: ['Compact 1U / 2U chassis', 'Optical & electrical boards convergence within a single chassis', 'Supports ETSI, 19”, 21” & 23” racks for diverse deployment scenarios', '1+1 power supply & fan redundancy', 'Supports third-party hardware integration & alien wavelengths for multi-vendor interoperability', 'Front-to-back airflow, optimized for data center environments'],
    groups: [
      {
        title: 'Hardware',
        specs: [
          { label: 'Size (HxWxD)', value: '44 mm (1U) × 442 mm × 454 mm' },
          { label: 'Weight', value: '6kg' },
          { label: 'Number of slots', value: '4' },
          { label: 'Cooling', value: 'Front to rear airflow' },
          { label: 'Rack', value: '19” · ETSI' },
        ],
      },
      { title: 'Power and environment', specs: [UTP1800_POWER, UTP1800_CLIMATE, { label: 'Maximum transmission capacity', value: '6.4T' }] },
      UTP1800_TRANSPORT,
      { title: 'Service boards (slides 8 and 9)', specs: [{ label: 'UTP1800 service boards', value: UTP1800_BOARDS }] },
      { title: 'Best fit (slide 7)', specs: [{ label: 'Best fit', value: 'DCI, metro coherent transport and high-capacity electrical services' }] },
    ],
    related: ['utp1800-2u', 'boards'],
    source: 'UTP brochure v1.3, slides 1, 2 and 7',
  },
  {
    id: 'utp1800-2u',
    name: 'UTP1800-2U',
    kind: 'Chassis',
    family: 'UTP1800',
    img: 'utp1800-2u',
    tagline: 'Higher density with controller redundancy',
    summary: UTP_SUMMARY,
    figures: [
      { value: '12.8T', label: 'Maximum transmission capacity' },
      { value: '8', label: 'Service slots' },
      { value: '11 kg', label: 'Weight' },
      { value: '1+1', label: 'Main control' },
    ],
    diagram: { kind: 'chassis', u: 2, slots: 8, airflow: 'front-rear' },
    stage: 1,
    features: ['Compact 1U / 2U chassis', 'Optical & electrical boards convergence within a single chassis', 'Supports ETSI, 19”, 21” & 23” racks for diverse deployment scenarios', '1+1 power supply & fan redundancy', 'Supports third-party hardware integration & alien wavelengths for multi-vendor interoperability', 'Front-to-back airflow, optimized for data center environments'],
    groups: [
      {
        title: 'Hardware',
        specs: [
          { label: 'Size (HxWxD)', value: '88 mm (2U) × 442 mm × 460 mm' },
          { label: 'Weight', value: '11 kg' },
          { label: 'Number of slots', value: '8' },
          { label: 'Cooling', value: 'Front to rear airflow' },
          { label: 'Rack', value: '19” · ETSI' },
          { label: 'Main control', value: '1+1' },
        ],
      },
      { title: 'Power and environment', specs: [UTP1800_POWER, UTP1800_CLIMATE, { label: 'Maximum transmission capacity', value: '12.8T' }] },
      UTP1800_TRANSPORT,
      { title: 'Service boards (slides 8 and 9)', specs: [{ label: 'UTP1800 service boards', value: UTP1800_BOARDS }] },
      { title: 'Best fit (slide 7)', specs: [{ label: 'Best fit', value: 'DCI, metro coherent transport and high-capacity electrical services' }] },
    ],
    related: ['utp1800-1u', 'boards'],
    source: 'UTP brochure v1.3, slides 1, 2 and 7',
  },
  {
    id: 'utp1200-1u',
    name: 'UTP1200-1U',
    kind: 'Chassis',
    family: 'UTP1200',
    img: 'utp1200-1u',
    tagline: 'Flexible chassis options for optical aggregation',
    summary: UTP_SUMMARY,
    figures: [
      { value: '4', label: 'Service slots' },
      { value: '1U', label: 'Height' },
      { value: '325 mm', label: 'Depth' },
      { value: '–5–50 °C', label: 'Operating range' },
    ],
    diagram: { kind: 'chassis', u: 1, slots: 4, airflow: 'left-right' },
    stage: 4,
    groups: [
      {
        title: 'Hardware',
        specs: [
          { label: 'Size (HxWxD)', value: '44 mm (2U) × 445 mm × 325 mm', check: 'The brochure writes "(2U)" for this 1U chassis. Confirm the height label.' },
          { label: 'Number of slots', value: '4 Slots' },
          { label: 'Cooling', value: 'Left-right ventilation' },
          { label: 'Rack', value: '19” rack · left-to-right airflow' },
          { label: 'Weight', value: '—', check: 'The brochure gives no weight for the UTP1200 chassis.' },
        ],
      },
      { title: 'Power and environment', specs: [UTP1200_POWER, { label: 'Temperature and Humidity', value: ['–5°C to 50°C', '10% to 90% (indoor environment), no condensation'] }] },
      UTP1200_MODULES,
      { title: 'Best fit (slide 7)', specs: [{ label: 'Best fit', value: 'Compact optical access, aggregation, protection and amplification' }] },
    ],
    related: ['utp1200-2u', 'utp1200-5u', 'boards'],
    source: 'UTP brochure v1.3, slides 5, 7 and 9',
  },
  {
    id: 'utp1200-2u',
    name: 'UTP1200-2U',
    kind: 'Chassis',
    family: 'UTP1200',
    img: 'utp1200-2u',
    tagline: 'Flexible chassis options for optical aggregation',
    summary: UTP_SUMMARY,
    figures: [
      { value: '8', label: 'Service slots' },
      { value: '2U', label: 'Height' },
      { value: '225 / 325 mm', label: 'Depth, DC / AC' },
      { value: '–5–50 °C', label: 'Operating range' },
    ],
    diagram: { kind: 'chassis', u: 2, slots: 8, airflow: 'left-right' },
    stage: 4,
    groups: [
      {
        title: 'Hardware',
        specs: [
          { label: 'Size (HxWxD)', value: ['DC: 88 mm (2U) × 444 mm × 225 mm', 'AC: 88 mm (2U) × 444 mm × 325 mm'] },
          { label: 'Number of slots', value: '8 Slots' },
          { label: 'Cooling', value: 'Left-right ventilation' },
          { label: 'Weight', value: '—', check: 'The brochure gives no weight for the UTP1200 chassis.' },
        ],
      },
      { title: 'Power and environment', specs: [UTP1200_POWER, { label: 'Temperature and Humidity', value: ['–5°C to 50°C', '10% to 90% (indoor environment), no condensation'] }] },
      UTP1200_MODULES,
      { title: 'Best fit (slide 7)', specs: [{ label: 'Best fit', value: 'Compact optical access, aggregation, protection and amplification' }] },
    ],
    related: ['utp1200-1u', 'utp1200-5u', 'boards'],
    source: 'UTP brochure v1.3, slides 5, 7 and 9',
  },
  {
    id: 'utp1200-5u',
    name: 'UTP1200-5U',
    kind: 'Chassis',
    family: 'UTP1200',
    img: 'utp1200-5u',
    tagline: 'Higher-density optical layer across 19”, 21” and 23” racks',
    summary: UTP_SUMMARY,
    figures: [
      { value: '16–19', label: 'Slots, by PSU' },
      { value: '5U', label: 'Height' },
      { value: '19” / 21” / 23”', label: 'Rack support' },
      { value: '–10–50 °C', label: 'Operating range' },
    ],
    diagram: { kind: 'chassis', u: 5, slots: 16, extra: 3, airflow: 'left-right' },
    stage: 4,
    groups: [
      {
        title: 'Hardware',
        specs: [
          { label: 'Size (HxWxD)', value: '222 mm (5U) × 444 mm × 225 mm' },
          { label: 'Number of slots', value: ['1+1 DC: 19 Slots', '1+1 AC: 16 Slots', 'AC+DC: 17 Slots'] },
          { label: 'Cooling', value: 'Left-right ventilation' },
          { label: 'Rack', value: '19” / 21” / 23” rack support' },
          { label: 'Weight', value: '—', check: 'The brochure gives no weight for the UTP1200 chassis.' },
        ],
      },
      { title: 'Power and environment', specs: [UTP1200_POWER, { label: 'Temperature and Humidity', value: ['–10°C to 50°C', '5% to 95% (indoor environment), no condensation'] }] },
      UTP1200_MODULES,
      { title: 'Best fit (slide 7)', specs: [{ label: 'Best fit', value: 'Higher-density optical layer across 19”, 21” and 23” racks' }] },
    ],
    related: ['utp1200-1u', 'utp1200-2u', 'boards'],
    source: 'UTP brochure v1.3, slides 5, 7 and 9',
  },

  // ------------------------------------------------------------------ boards
  {
    id: 'boards',
    name: 'UTP service boards',
    kind: 'Service boards',
    family: 'UTP',
    img: 'board-t4qh',
    tagline: 'Build capacity around the service—not around a fixed line rate.',
    summary:
      'UTP1800 electrical boards combine pluggable client interfaces with coherent line-side options across 50 GHz and 100 GHz channel plans. Create terminal, line-amplifier and ROADM sites using boards for amplification, multiplexing, protection, monitoring, timing and fibre diagnostics.',
    figures: [
      { value: '10G–800G', label: 'Coherent transport' },
      { value: '50 / 100 GHz', label: 'Channel plans' },
      { value: '9', label: 'Electrical boards' },
      { value: '8', label: 'Optical-layer boards' },
    ],
    diagram: { kind: 'boards' },
    stage: 1,
    features: [
      'One platform, multiple traffic profiles: Aggregate 10GE, 40GE, 100GE and 400GE services into 200G, 400G and 800G coherent wavelengths.',
      'Extended C-band flexibility: Selected boards support ITU-T G.694.1 DWDM operation with wavelength adjustment across 50 GHz or 100 GHz grids.',
      'Integrated amplification for terminal and line sites: EDFA options combine C-band booster and pre-amplifier functions for terminal sites, while dual line-amplifier variants support intermediate locations.',
    ],
    groups: [],
    tables: [
      {
        title: 'Electrical service layer (slide 8)',
        head: ['Board', 'Class', 'Grid', 'Client → line'],
        rows: [
          ['T4QEH', '800G coherent', '100 GHz', '4 × 400GE → 2 × 800G 16QAM'],
          ['T8EH', '800G coherent', '100 GHz', '4 × 400GE or 8 × 100GE → 800G; also supports 400G line options'],
          ['T2QQH', '400G coherent', '100 GHz', '2 × 400GE → 2 × 400G 16QAM / 16QAM-PCS / QPSK'],
          ['T4QH', '400G coherent', '100 GHz', '4 × 100GE → 1 × 400G 16QAM / 16QAM-PCS / QPSK'],
          ['T3QQH-Q', '400G coherent', '100 GHz', 'Three 400GE / 100GE / 40GE channels · roadmap 2026 Q4'],
          ['T4DH / T2DH', '200G coherent', '50 GHz', 'Four or two 100GE clients into 200G 16QAM / QPSK'],
          ['M2H10DH', '200G coherent', '50 GHz', 'Flexible 100GE, 40GE and 10GE combinations into a 200G line'],
          ['M20DH', '200G coherent', '50 GHz', '20 × 10GE → 1 × 200G; supports Ethernet, OTU, STM and FC services'],
          ['M8X2', 'Anyrate services', '50 GHz', '8 × anyrate → 2 × 10G colour or grey light. Supports 2.5G, OTU1, STM-16, GE, FE and STM-1/4 services'],
        ],
      },
      {
        title: 'Optical service layer (slide 9)',
        head: ['Board', 'Function'],
        rows: [
          ['OA · EDFA', 'EDFA options combine C-band booster and pre-amplifier functions for terminal sites, while dual line-amplifier variants support intermediate locations.'],
          ['OMD40 / 48 / 96', '40-, 48- and 96-channel MUX / DEMUX options.'],
          ['OLP · 1S / 2S', 'Single- or dual-channel optical line protection.'],
          ['OCM · 1S', 'Eight-channel spectral analysis for optical monitoring.'],
          ['OTDR · 1S', 'Eight-channel cable monitoring and fault localization.'],
          ['TWSS09 / 20', '9-degree / 20-degree ROADM with integrated OA, OSC and OTDR (UTP1800)'],
          ['TFF', 'Four-channel add/drop filtering'],
          ['CTM-W / E', 'Clock-signal service boards (UTP1800)'],
        ],
      },
    ],
    related: ['utp1800-1u', 'utp1800-2u', 'utp1200-5u'],
    source: 'UTP brochure v1.3, slides 8 and 9',
  },

  // ------------------------------------------------------------------ converters
  {
    id: 'mc-b101',
    name: 'MC-B101',
    kind: 'Media converter',
    family: 'Media converters',
    img: 'mc-b101',
    tagline: '100G Optical Media Converter',
    summary: `${MC_INTRO} 100G Media converter is a wavelength converter, it is to convert optical signals into electrical signals, and then convert them into another wavelength of optical signal, this is also known as fiber optic conversion repeater. The product is generally used to extend transmission distance, and is usually located in the access layer application of broadband metro area networks.`,
    figures: [
      { value: '100GE', label: '100GE / 50GE / 40GE' },
      { value: '2 × QSFP', label: 'Optical interface' },
      { value: 'Unlimited', label: 'MTU size' },
      { value: '0–55 °C', label: 'Operating temperature' },
    ],
    diagram: {
      kind: 'ports',
      ports: [
        { id: 'Port 1', type: 'Low Power QSFP', side: 'in' },
        { id: 'Port 2', type: 'High Power QSFP', side: 'out' },
      ],
      modes: [
        { name: 'SR4 to LR4/ER4', from: 'SR4', to: 'LR4/ER4' },
        { name: 'LR1 to LR4', from: 'LR1', to: 'LR4' },
        { name: 'LR4 to ER4', from: 'LR4', to: 'ER4' },
        { name: 'FR to LR/ER', from: 'FR', to: 'LR/ER' },
        { name: 'Gray to DWDM', from: 'Gray', to: 'DWDM' },
      ],
    },
    stage: 1,
    features: [
      'Optical Wavelength Converter',
      'Supports 100GE / 50GE / 40GE',
      'Dual QSFP Port Design',
      'Short Reach to Long Reach Optical Conversion',
      'Supports Gray Optics to DWDM Wavelength Conversion',
      'Link Fault Pass Through (LFP) Supported',
      'Unlimited MTU Size',
      'Power Redundancy Design',
      'Desktop / DIN Rail / Wall / Rack Installation',
      'DC 12V/2A External Power Supply',
    ],
    groups: [
      {
        title: 'Specifications',
        specs: [
          { label: 'Model', value: 'MC-B101' },
          { label: 'Conversion Function', value: 'Optical signal wavelength conversion' },
          { label: 'Supported Ethernet Rate', value: '100GE / 50GE / 40GE' },
          { label: 'Optical Interface', value: '2 × QSFP Ports' },
          { label: 'QSFP Compatibility', value: '100GE / 50GE / 40GE QSFP Modules' },
          { label: 'Wavelength Conversion Support', value: 'SR4 to LR4/ER4, LR1 to LR4, LR4 to ER4, FR to LR/ER, Gray to DWDM' },
          { label: 'Port Configuration', value: 'Port 1 for Low Power QSFP, Port 2 for High Power QSFP' },
          { label: 'Link Fault Pass Through', value: 'Supported' },
          { label: 'MTU Size', value: 'Unlimited' },
          { label: 'Power Supply', value: 'DC 12V / 2A External Adapter' },
          { label: 'Power Redundancy', value: '—', check: 'The site shows this label with no value.' },
          { label: 'Dimension', value: '75 × 25 × 103 mm' },
          { label: 'Installation Method', value: 'Desktop / DIN Rail / Wall / Rack Mount' },
          { label: 'LED Indicator', value: 'Green: Link Up / Red: Link Down' },
        ],
      },
      {
        title: 'Compliance and environment',
        specs: [
          { label: 'EMC Standard', value: 'FCC / CE Class A' },
          { label: 'Safety Standard', value: 'IEC 62368-1' },
          { label: 'Environmental Compliance', value: 'RoHS & REACH' },
          { label: 'Operating Temperature', value: '0°C ~ 55°C' },
          { label: 'Storage Temperature', value: '-25°C ~ 75°C' },
          { label: 'Operating Humidity', value: '5% ~ 90% Non-Condensing' },
        ],
      },
    ],
    related: ['mc-x101', 'mc-g101', 'mc-c101'],
    source: 'optikwave.com MC-B101 product page',
    url: 'https://optikwave.com/product/mc-b101/',
  },
  {
    id: 'mc-x101',
    name: 'MC-X101',
    kind: 'Media converter',
    family: 'Media converters',
    img: 'mc-x101',
    tagline: 'Media converter 10G copper/optical to 10G optical',
    summary: `${MC_INTRO} X101 10G converter supports two types media for network connection such as 10G Base-T and 10G SFP+. The media converter is designed with a switch controller and buffer memory that connects two types segments to operate smoothly. With internal power unit, it provides good stability and reliability`,
    figures: [
      { value: '10G', label: 'Copper or optical to optical' },
      { value: '80 km', label: '10G Base-ZR max distance' },
      { value: '10 KB', label: 'MTU size' },
      { value: '73.6 × 20 × 103', label: 'Size W × H × D, mm' },
    ],
    diagram: {
      kind: 'ports',
      ports: [
        { id: 'P2', type: 'RJ45 · 10M–10G', side: 'in' },
        { id: 'P1', type: 'SFP+ · 1G / 10G', side: 'in' },
        { id: 'P3', type: 'SFP+ · 10G', side: 'out' },
      ],
      modes: [
        { name: 'Media converter mode', from: 'P2', to: 'P3' },
        { name: 'Wavelength converter mode', from: 'P1', to: 'P3' },
      ],
    },
    stage: 0,
    features: [
      'Physical size in W x H x D (mm): 73.6 x 20 x 103',
      'Media converter 10G copper/optical to 10G optical',
      'Wavelength Converter 850nm/1310nm/1550nm to 1310nm/1550nm/WDM wavelength',
      'Support LFP (link fault pass) function',
      'Support loopback per port',
      'Support flow control, enable or disable by DIP',
      'MTU size 10Kbyte',
      'Mounting application: Desktop, Din rail, Wall, and Rack',
    ],
    groups: [
      {
        title: 'Specifications',
        specs: [
          { label: 'Model', value: 'AP-MC G101', check: 'The MC-X101 page shows the model "AP-MC G101", the code of another product.' },
          {
            label: 'Standards',
            value: ['10/100BASE-TX/1000BASE-T to 10G Base-SR/LR', '2.5G/5G/10G BASE-T to 10G Base-SR/LR', '1000BASE-X to 10G Base-SR/LR', '10G Base-SR/LR to 10G Base-SR/LR'],
          },
          {
            label: 'Auto negotiation',
            value: [
              'Transparent to L1/L2 signaling and traffic. Auto negotiation enabled by default. Port speed can be negotiated as 10M/100M/1G/2.5G/5G/10G.',
              'Support Auto negotiation bypass mode. Ignore the auto negotiation setting in peer end.',
            ],
          },
          { label: 'Power', value: 'External power adapter DC 5V(2A) or 12V(1A)' },
          { label: 'Power consumption', value: 'Low power consumption 5 Walt', check: '"Walt" should read "Watt".' },
          { label: 'TBF', value: '> 100000', check: 'Probably MTBF; the unit (hours) is missing.' },
          { label: 'EMC', value: 'CE Class A' },
          { label: 'Temperature', value: ['Fan-less, C-temperature (0℃~50℃) if with C-temp SFP/SFP+', 'I-temperature (-40℃~65℃) if with I-Temp SFP/SFP+'] },
          { label: 'Combo port', value: 'Either copper or optical port can be used for client service.' },
        ],
      },
    ],
    tables: [
      {
        title: 'Fiber Technical Specifications',
        head: ['', '10G Base‑SR', '10G Base‑LR', '10G Base‑ER', '10G Base‑ZR'],
        rows: [
          ['Connector type', 'LC', 'LC', 'LC', 'LC'],
          ['Fiber type', 'Multi‑mode', 'Single‑mode', 'Single‑mode', 'Single‑mode'],
          ['Wavelength', '850nm', '1310nm', '1550nm', '1550nm'],
          ['Max Distance', '<300M', '10Km', '40Km', '80Km'],
          ['Min TX PWR', '‑6.0dBm', '‑8.2dBm', '‑4.7dBm', '0dBm'],
          ['Max TX PWR', '‑1.0dBm', '‑0.5dBm', '4dBm', '5dBm'],
          ['Sensitivity', '<‑11dBm', '<‑14.4dBm', '<‑15.8dBm', '<‑23dBm'],
          ['Link Budget', '5.0dBm', '6.2dBm', '11.1dBm', '23.0dBm'],
        ],
        note: 'WDM plug can be supported. Please consult with Apeiro network technical support.',
        check: 'The note names another vendor ("Apeiro"). Replace with OptikWave technical support.',
      },
      {
        title: 'DIP Signal Description',
        head: ['DIP', 'Description'],
        rows: [
          ['LFP TP', 'Enable LFP (Link fault pass) function on RJ45 port, If RJ45 link down, the SFP port also changed to link down'],
          ['LFP FX', 'Enable LFP (Link fault pass) function on SFP port, If SFP link down, the RJ45 port also changed to link down'],
          ['Loopback P1', 'Enable loopback on PORT1'],
          ['Loopback P2', 'Enable loopback on PORT2'],
          ['Flow Control', 'Enable or disable flow control on all ports'],
          ['Port Speed', 'Select speed of P1 fiber port to 1G(1000BASE-X) or 10G(10GBASE-R)'],
          ['ReV', 'Reserve for future'],
        ],
        note: 'Power cycle is required when the switching status is changed.',
      },
    ],
    related: ['mc-g101', 'mc-b101', 'mc-c101'],
    source: 'optikwave.com MC-X101 product page',
    url: 'https://optikwave.com/product/mc-x101/',
  },
  {
    id: 'mc-g101',
    name: 'MC-G101',
    kind: 'Media converter',
    family: 'Media converters',
    img: 'mc-g101',
    tagline: 'Media converter 10/100BASE-TX/1000BASE-T to 100Base-FX/1000BASE-X',
    summary: `${MC_INTRO} Media converter are generally divided into two types. One is to exchange short distance twisted pair electrical signals with long-distance optical signals Ethernet transmission media conversion unit, commonly referred to as photoelectric converter; Another method is to convert optical signals into electrical signals, and then convert them into Another type of optical signal, also known as fiber optic conversion repeater.`,
    figures: [
      { value: '1G', label: 'Copper or SFP to SFP' },
      { value: '10240 Byte', label: 'MTU size' },
      { value: 'Fan-less', label: 'Passive cooling' },
      { value: '75 × 25 × 103', label: 'Size W × H × D, mm' },
    ],
    diagram: {
      kind: 'ports',
      ports: [
        { id: 'P2', type: 'RJ45 · 10/100/1000', side: 'in' },
        { id: 'P1', type: 'SFP · 100FX / 1000X', side: 'in' },
        { id: 'P3', type: 'SFP · 100FX / 1000X', side: 'out' },
      ],
      modes: [
        { name: 'Off: Media converter mode', from: 'P2', to: 'P3' },
        { name: 'On: Wavelength converter mode', from: 'P1', to: 'P3' },
      ],
    },
    stage: 0,
    features: [
      'Physical size in W x H x D (mm): 75 x 25 x 103',
      'Media converter 10/100BASE-TX/1000BASE-T to 100Base-FX/1000BASE-X',
      'Wavelength Converter 100BASE-FX/1000BASE-X to 100BASE-FX/1000BASE-X',
      'Auto negotiation: Support Auto negotiation and bypass mode',
      'Support LFP (link fault pass) function',
      'Support loopback per port',
      'Support flow control',
      'MTU size 10240Byte',
      'External power adapter DC 5V(or 12V)/2A',
      'EMC: CE Class A',
      'Fan-less, passive cooling',
      'Mounting application: Desktop, Din rail, Wall, and Rack',
    ],
    groups: [{ title: 'Model', specs: [{ label: 'Model', value: 'AP-MC G101', check: 'The "AP-" prefix does not match the OptikWave name. Confirm the model code.' }] }, MC_ENV_I],
    tables: [
      {
        title: 'Mode select and DIP switches',
        head: ['DIP', 'Description'],
        rows: [
          ['Mode select', 'Select media converter or SFP wavelength converter. Off: Media converter mode, enable traffic from RJ45(P2) to SFP(P3), SFP(P1) is down. On: Wavelength converter mode, enable traffic from SFP(P1) to SFP(P3), RJ45(P2) is down'],
          ['LFP TP', 'Enable LFP (Link fault pass) function on RJ45 port, If RJ45 link down, the SFP port also changed to link down'],
          ['LFP FX', 'Enable LFP (Link fault pass) function on SFP port, If SFP link down, the RJ45 port also changed to link down'],
          ['Loopback P1', 'Enable loopback on PORT1'],
          ['Loopback P2', 'Enable loopback on PORT2'],
          ['Loopback P3', 'Enable loopback on PORT3'],
          ['Port Speed', 'Off: interwork with 1000Base-X or Auto. Applicable to P1/P3. On: interwork with 100Base-FX. Applicable to P1/P3'],
        ],
        note: 'LFP only used to media converter mode. Power cycle is required when the switching status is changed.',
      },
    ],
    related: ['mc-x101', 'mc-c101', 'mc-b101'],
    source: 'optikwave.com MC-G101 product page',
    url: 'https://optikwave.com/product/mc-g101/',
  },
  {
    id: 'mc-c101',
    name: 'MC-C101',
    kind: 'Media converter',
    family: 'Media converters',
    img: 'mc-c101',
    tagline: 'Media converter 10/100BASE-TX to 100Base-FX',
    summary: `${MC_INTRO} Media converter C101 is to exchange short distance twisted pair electrical signals with long-distance optical signals Ethernet transmission media conversion unit, commonly referred to as photoelectric converter.`,
    figures: [
      { value: '100M', label: 'Copper to fibre' },
      { value: '2 W', label: 'Power consumption' },
      { value: '1552 Byte', label: 'MTU size' },
      { value: '70 × 26 × 105', label: 'Size W × H × D, mm' },
    ],
    diagram: {
      kind: 'ports',
      ports: [
        { id: 'TX', type: 'RJ45 · 10/100BASE-TX', side: 'in' },
        { id: 'FX', type: 'Fiber · 100Base-FX', side: 'out' },
      ],
      modes: [{ name: 'Media converter', from: 'TX', to: 'FX' }],
    },
    stage: 0,
    features: [
      'Physical size in W x H x D (mm): 70x 26 x 105',
      'Media converter 10/100BASE-TX to 100Base-FX',
      'Auto negotiation: Support Auto negotiation and bypass mode (Auto negotiation disable in peer end)',
      'MTU size 1552 Byte',
      'External power adapter DC 5V/1A or 12V/1A',
      'Power consumption: 2 Watt',
      'EMC: CE Class A',
      'Fan-less, passive cooling',
      'Mounting application: Desktop, Din rail, Wall, and Rack',
    ],
    groups: [
      {
        title: 'Model',
        specs: [
          { label: 'Model', value: 'AP-MC C101', check: 'The "AP-" prefix does not match the OptikWave name. Confirm the model code.' },
          { label: 'Listed feature', value: 'Supports LR1 to LR4 Conversion', check: 'This 100M copper converter lists an MC-B101 (100G) feature. Probably copied by mistake.' },
        ],
      },
      MC_ENV_I,
    ],
    tables: [
      {
        title: 'Port LED Description',
        head: ['LED', '', 'Color', 'Description'],
        rows: [
          ['TX', '100', 'Green', 'ON: Copper port speed is 100M; OFF: 10M or No Link'],
          ['TX', 'LINK/ACT', 'Green', 'ON: Copper port link is up; Blink: Active; OFF: No Link'],
          ['FX', '100', 'Green', 'ON: Fiber port speed is 100M; OFF: No Link'],
          ['FX', 'LINK/ACT', 'Green', 'ON: Fiber port link is up; Blink: Active; OFF: No Link'],
          ['FDX', '', 'Green', 'ON: Copper port is Full Duplex; Blink: when peer device disable auto negotiation and set to full Duplex. OFF: Copper port is half Duplex;'],
          ['PWR', '', 'Green', 'ON: Power is good OFF: No power'],
        ],
      },
    ],
    related: ['mc-g101', 'mc-x101', 'mc-b101'],
    source: 'optikwave.com MC-C101 product page',
    url: 'https://optikwave.com/product/mc-c101/',
  },
]

export const sheetById = (id: string) => sheets.find((s) => s.id === id)
export const checksOf = (s: Sheet) => [
  ...s.groups.flatMap((g) => g.specs.filter((x) => x.check).map((x) => ({ where: x.label, text: x.check! }))),
  ...(s.tables ?? []).filter((t) => t.check).map((t) => ({ where: t.title, text: t.check! })),
]
const flat = (v: string | string[]) => (Array.isArray(v) ? v.join(' · ').replace(/: · /g, ': ') : v)

// Every line of every sheet, for the spec search.
export function searchIndex() {
  return sheets.flatMap((s) => [
    ...s.groups.flatMap((g) => g.specs.map((x) => ({ sheet: s, label: x.label, text: flat(x.value) }))),
    ...(s.tables ?? []).flatMap((t) => t.rows.map((r) => ({ sheet: s, label: `${t.title}: ${r[0]}`, text: r.slice(1).join(' · ') }))),
    ...(s.features ?? []).map((f) => ({ sheet: s, label: 'Feature', text: f })),
  ])
}

// Chassis finder. Each answer keeps the chassis that the brochure data allows.
export const finder = [
  {
    id: 'role',
    q: 'What does the site need to do?',
    options: [
      { label: 'Coherent transport, 10G to 800G', keep: ['utp1800-1u', 'utp1800-2u'] },
      { label: 'Optical access, aggregation, protection or amplification', keep: ['utp1200-1u', 'utp1200-2u', 'utp1200-5u'] },
      { label: 'Not sure yet', keep: null },
    ],
  },
  {
    id: 'slots',
    q: 'How many service slots?',
    options: [
      { label: '4 is enough', keep: ['utp1800-1u', 'utp1200-1u', 'utp1800-2u', 'utp1200-2u', 'utp1200-5u'] },
      { label: '8', keep: ['utp1800-2u', 'utp1200-2u', 'utp1200-5u'] },
      { label: 'More than 8', keep: ['utp1200-5u'] },
    ],
  },
  {
    id: 'air',
    q: 'Airflow in the room?',
    options: [
      { label: 'Front to rear (data center hot / cold aisle)', keep: ['utp1800-1u', 'utp1800-2u'] },
      { label: 'Left-right is fine', keep: null },
    ],
  },
] as const

export const COMPARE_ROWS: [string, (s: Sheet) => string][] = [
  ['Family', (s) => s.family],
  ['Best fit', (s) => s.tagline],
  ...['Size (HxWxD)', 'Weight', 'Number of slots', 'Cooling', 'Power', 'Temperature and Humidity', 'Maximum transmission capacity', 'Rack', 'Supported Line rate'].map(
    (label): [string, (s: Sheet) => string] => [label, (s) => {
      const x = s.groups.flatMap((g) => g.specs).find((sp) => sp.label === label)
      return x ? flat(x.value) : '—'
    }],
  ),
]
