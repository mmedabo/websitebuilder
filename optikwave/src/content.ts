// Content for the OptikWave concept site.
// Sources (copies in reference/optikwave/):
//   [site]      optikwave.com pages, crawled November 2026
//   [brochure]  OptikWave-UTP-Brochure-v1.3-20260826.pptx (the only file on the site's Datasheet page)
// Explanations of how DWDM works are general optical-networking background, written for
// this concept; they name OptikWave boards only where the brochure gives that function.

export const BASE = import.meta.env.BASE_URL
export const img = (name: string) => `${BASE}img/${name}.webp`

export const company = {
  name: 'OptikWave',
  // [site] home hero
  headline: ['Global optical networking vendor', 'delivering open optical transport', 'to every user'],
  lead: 'OptikWave is a global optical networking vendor delivering carrier-grade transport and access solutions for data centers, telecom operators, and enterprises. From access to core backbone, we build the optical infrastructure that keeps the world connected.',
  // [brochure] closing slides
  motto: 'Infinite connectivity, infinite possibilities.',
  // [site] about-us
  founded: 'Established in Singapore in 2026',
  about:
    'OptikWave is a Singapore-headquartered optical transport vendor serving global customers. We provide networking solutions for the AI, cloud, and 5G era, helping data centers, telecom operators, and enterprises expand connectivity with flexible, open, and scalable platforms.',
  email: 'sales@optikwave.com',
  phone: '+65 6957 5728',
  phoneHref: 'tel:+6569575728',
  web: 'optikwave.com',
}

// [site] about-us: three proof points under "Who We Are"
export const proofPoints = [
  { value: '1G–800G', label: 'Scalable platforms, backed by local technical support and regional inventory' },
  { value: 'Open', label: 'Multi-vendor architecture supporting alien wavelengths and third-party integration' },
  { value: '24/7', label: 'Local technical support from the Singapore-based technical team' },
]

// [site] home "We're not a parts broker" block
export const notABroker = [
  "We're not a parts broker. We design, validate and deliver optical solutions end-to-end, tailored to your network requirements, distances and protocols.",
  'Our in-house R&D team develops custom optical solutions from specification to production, covering wavelength planning, transmission distance and unique form-factor requirements.',
]

// ---------------------------------------------------------------------------------------
// The wavelength journey: one light signal through a DWDM link, stage by stage.
// `boards` are the OptikWave parts that the [brochure] lists for that function.
export type Stage = {
  id: string
  step: string
  title: string
  what: string
  boards: { name: string; note: string; img?: string }[]
  stat?: { value: string; label: string }
}

export const journey: Stage[] = [
  {
    id: 'client',
    step: '01',
    title: 'Client services arrive',
    what: 'Routers, switches and storage hand over Ethernet, OTN, SDH/SONET or SAN traffic on short-reach "grey" optics. Each service still needs its own fibre at this point.',
    boards: [{ name: 'Client interfaces', note: 'SFP, SFP+, QSFP+, QSFP28, QSFP-DD' }],
    stat: { value: 'FE → 400GE', label: 'Ethernet client services' },
  },
  {
    id: 'transponder',
    step: '02',
    title: 'Each service gets its own wavelength (λ)',
    what: 'A transponder or muxponder turns client signals into one coherent wavelength on the ITU-T G.694.1 DWDM grid. Several slower services can share one fast wavelength.',
    boards: [
      { name: 'T4QEH', note: '4 × 400GE → 2 × 800G 16QAM', img: 'board-t4qeh' },
      { name: 'T4QH', note: '4 × 100GE → 1 × 400G 16QAM / 16QAM-PCS / QPSK', img: 'board-t4qh' },
      { name: 'T2DH', note: 'Two 100GE clients into 200G', img: 'board-t2dh' },
      { name: 'M20DH', note: '20 × 10GE → 1 × 200G', img: 'board-m20dh' },
    ],
    stat: { value: '10G → 800G', label: 'Line rates on UTP1800' },
  },
  {
    id: 'mux',
    step: '03',
    title: 'All wavelengths share one fibre',
    what: 'A multiplexer combines the wavelengths onto a single fibre. Each channel keeps its own slot in the spectrum, 50 GHz or 100 GHz apart.',
    boards: [{ name: 'OMD40 / 48 / 96', note: '40-, 48- and 96-channel MUX / DEMUX', img: 'board-omd' }],
    stat: { value: '191.3–196.1 THz', label: 'Wavelength range' },
  },
  {
    id: 'booster',
    step: '04',
    title: 'Boost before the long run',
    what: 'An erbium-doped fibre amplifier (EDFA) raises the power of all channels together, before the signal leaves the terminal site.',
    boards: [{ name: 'OA · EDFA', note: 'C-band booster and pre-amplifier for terminal sites', img: 'board-edfa' }],
  },
  {
    id: 'span',
    step: '05',
    title: 'Across the fibre span',
    what: 'Light fades over distance. Line amplifiers at intermediate sites restore it, an OTDR watches the cable for faults, and line protection switches to a standby fibre if the working one is cut.',
    boards: [
      { name: 'OA · line amplifier', note: 'Dual line-amplifier variants for intermediate locations' },
      { name: 'RA', note: 'Raman amplifier module (UTP1200)' },
      { name: 'OTDR · 1S', note: 'Eight-channel cable monitoring and fault localization', img: 'board-otdr' },
      { name: 'OLP · 1S / 2S', note: 'Single- or dual-channel optical line protection', img: 'board-olp' },
    ],
  },
  {
    id: 'roadm',
    step: '06',
    title: 'Add or drop a wavelength, no conversion',
    what: 'At a ROADM node, chosen wavelengths leave or join the fibre in the optical domain, while the others pass straight through.',
    boards: [
      { name: 'TWSS09 / 20', note: '9-degree / 20-degree ROADM with integrated OA, OSC and OTDR', img: 'board-roadm' },
      { name: 'TFF', note: 'Four-channel add/drop filtering' },
    ],
  },
  {
    id: 'monitor',
    step: '07',
    title: 'Check every channel',
    what: 'An optical channel monitor measures the power of each wavelength, so the network management system can see a weak channel before a customer does.',
    boards: [
      { name: 'OCM · 1S', note: 'Eight-channel spectral analysis for optical monitoring', img: 'board-ocm' },
      { name: 'NMS', note: 'Unified network management' },
    ],
  },
  {
    id: 'receive',
    step: '08',
    title: 'Separate and deliver',
    what: 'A pre-amplifier lifts the weakened signal, the demultiplexer splits the wavelengths apart, and the far-end transponder hands each service back to the customer equipment.',
    boards: [
      { name: 'OA · EDFA pre-amplifier', note: 'Terminal-site pre-amplification' },
      { name: 'OMD40 / 48 / 96', note: 'DEMUX: the same board family as the MUX' },
    ],
    stat: { value: 'P2P · chain · star · ring', label: 'Supported network types' },
  },
]

// ---------------------------------------------------------------------------------------
// UTP family. [brochure] slides 2, 5 and 7.
export type Chassis = {
  id: string
  name: string
  family: 'UTP1800' | 'UTP1200'
  img: string
  bestFit: string
  slots: string
  size: string
  weight?: string
  cooling: string
  power: string[]
  climate: string
  capacity?: string
  racks: string
}

export const chassis: Chassis[] = [
  {
    id: 'utp1800-1u',
    name: 'UTP1800-1U',
    family: 'UTP1800',
    img: 'utp1800-1u',
    bestFit: 'Compact coherent transport',
    slots: '4',
    size: '44 × 442 × 454 mm',
    weight: '6 kg',
    cooling: 'Front to rear airflow',
    power: ['–40 to –72 VDC', '100–240 VAC', '180–300 VHDC'],
    climate: 'Long term 0–40 °C, 5–85 % · short term –5–45 °C, 5–90 %',
    capacity: '6.4T',
    racks: '19″ · ETSI',
  },
  {
    id: 'utp1800-2u',
    name: 'UTP1800-2U',
    family: 'UTP1800',
    img: 'utp1800-2u',
    bestFit: 'Higher density with controller redundancy',
    slots: '8',
    size: '88 × 442 × 460 mm',
    weight: '11 kg',
    cooling: 'Front to rear airflow',
    power: ['–40 to –72 VDC', '100–240 VAC', '180–300 VHDC'],
    climate: 'Long term 0–40 °C, 5–85 % · short term –5–45 °C, 5–90 %',
    capacity: '12.8T',
    racks: '19″ · ETSI',
  },
  {
    id: 'utp1200-1u',
    name: 'UTP1200-1U',
    family: 'UTP1200',
    img: 'utp1200-1u',
    bestFit: 'Compact optical access, aggregation, protection and amplification',
    slots: '4',
    size: '44 × 445 × 325 mm',
    cooling: 'Left-to-right ventilation',
    power: ['–38.5 to –72 VDC', '100–260 VAC'],
    climate: '–5–50 °C, 10–90 % RH',
    racks: '19″ rack',
  },
  {
    id: 'utp1200-2u',
    name: 'UTP1200-2U',
    family: 'UTP1200',
    img: 'utp1200-2u',
    bestFit: 'Compact optical access, aggregation, protection and amplification',
    slots: '8',
    size: '88 × 444 mm · 225 mm DC / 325 mm AC depth',
    cooling: 'Left-to-right ventilation',
    power: ['–38.5 to –72 VDC', '100–260 VAC'],
    climate: '–5–50 °C, 10–90 % RH',
    racks: '19″ rack',
  },
  {
    id: 'utp1200-5u',
    name: 'UTP1200-5U',
    family: 'UTP1200',
    img: 'utp1200-5u',
    bestFit: 'Higher-density optical layer across 19″, 21″ and 23″ racks',
    slots: '16–19 by PSU',
    size: '222 × 444 × 225 mm',
    cooling: 'Left-to-right ventilation',
    power: ['–38.5 to –72 VDC', '100–260 VAC'],
    climate: '–10–50 °C, 5–95 % RH',
    racks: '19″ / 21″ / 23″',
  },
]

// [brochure] slide 1 "Product Features"
export const utpFeatures = [
  { title: 'Space saving', text: 'Compact 1U / 2U chassis' },
  { title: 'High integration', text: 'Optical & electrical boards convergence within a single chassis' },
  { title: 'Flexible installation', text: 'Supports ETSI, 19″, 21″ & 23″ racks for diverse deployment scenarios' },
  { title: 'High reliability', text: '1+1 power supply & fan redundancy' },
  { title: 'Open multi-vendor system', text: 'Supports third-party hardware integration & alien wavelengths for multi-vendor interoperability' },
  { title: 'DCI ready', text: 'Front-to-back airflow, optimized for data center environments' },
]

// [brochure] slide 2: client services carried by the UTP series
export const utpServices = [
  ['Ethernet', 'FE, GE, 10GE (LAN/WAN), 40GE, 100GE, 400GE'],
  ['SDH', 'STM-1, STM-4, STM-16, STM-64'],
  ['SONET', 'OC-3, OC-12, OC-48'],
  ['OTN', 'OTU2, OTU2e, OTU4'],
  ['SAN', '8G, 16G, 32G'],
  ['FlexE', '100G FlexE service'],
] as const

// [brochure] slide 8 and 9: service boards
export type Board = { name: string; layer: 'Coherent' | 'Optical layer'; rate?: string; grid?: string; text: string; img?: string; roadmap?: string }
export const boards: Board[] = [
  { name: 'T4QEH', layer: 'Coherent', rate: '800G', grid: '100 GHz', text: '4 × 400GE → 2 × 800G 16QAM', img: 'board-t4qeh' },
  { name: 'T8EH', layer: 'Coherent', rate: '800G', grid: '100 GHz', text: '4 × 400GE or 8 × 100GE → 800G; also supports 400G line options' },
  { name: 'T2QQH', layer: 'Coherent', rate: '400G', grid: '100 GHz', text: '2 × 400GE → 2 × 400G 16QAM / 16QAM-PCS / QPSK' },
  { name: 'T4QH', layer: 'Coherent', rate: '400G', grid: '100 GHz', text: '4 × 100GE → 1 × 400G 16QAM / 16QAM-PCS / QPSK', img: 'board-t4qh' },
  { name: 'T3QQH-Q', layer: 'Coherent', rate: '400G', grid: '100 GHz', text: 'Three 400GE / 100GE / 40GE channels', roadmap: 'Roadmap 2026 Q4' },
  { name: 'T4DH / T2DH', layer: 'Coherent', rate: '200G', grid: '50 GHz', text: 'Four or two 100GE clients into 200G 16QAM / QPSK', img: 'board-t2dh' },
  { name: 'M2H10DH', layer: 'Coherent', rate: '200G', grid: '50 GHz', text: 'Flexible 100GE, 40GE and 10GE combinations into a 200G line' },
  { name: 'M20DH', layer: 'Coherent', rate: '200G', grid: '50 GHz', text: '20 × 10GE → 1 × 200G; supports Ethernet, OTU, STM and FC services', img: 'board-m20dh' },
  { name: 'M8X2', layer: 'Coherent', rate: 'Anyrate', grid: '50 GHz', text: '8 × anyrate → 2 × 10G colour or grey light; supports 2.5G, OTU1, STM-16, GE, FE and STM-1/4' },
  { name: 'OA · EDFA', layer: 'Optical layer', text: 'C-band booster and pre-amplifier for terminal sites; dual line-amplifier variants for intermediate locations', img: 'board-edfa' },
  { name: 'OMD40 / 48 / 96', layer: 'Optical layer', text: '40-, 48- and 96-channel MUX / DEMUX options', img: 'board-omd' },
  { name: 'TWSS09 / 20', layer: 'Optical layer', text: '9-degree / 20-degree ROADM with integrated OA, OSC and OTDR', img: 'board-roadm' },
  { name: 'TFF', layer: 'Optical layer', text: 'Four-channel add/drop filtering' },
  { name: 'OLP · 1S / 2S', layer: 'Optical layer', text: 'Single- or dual-channel optical line protection', img: 'board-olp' },
  { name: 'OCM · 1S', layer: 'Optical layer', text: 'Eight-channel spectral analysis for optical monitoring', img: 'board-ocm' },
  { name: 'OTDR · 1S', layer: 'Optical layer', text: 'Eight-channel cable monitoring and fault localization', img: 'board-otdr' },
  { name: 'CTM-W / E', layer: 'Optical layer', text: 'Clock-signal service boards' },
]

// ---------------------------------------------------------------------------------------
// Media converters. [site] product pages (model names as on the product listing).
export const converters = [
  {
    id: 'mc-b101',
    name: 'MC-B101',
    kind: '100G optical wavelength converter',
    text: 'Converts between short-reach and long-reach 100GE / 50GE / 40GE optics, including grey optics to DWDM wavelengths, to extend existing fibre coverage.',
    specs: ['2 × QSFP ports', 'SR4 → LR4/ER4, LR1 → LR4, LR4 → ER4, FR → LR/ER, grey → DWDM', 'Link Fault Pass Through, unlimited MTU', 'DC 12 V / 2 A, power redundancy', '75 × 25 × 103 mm'],
  },
  {
    id: 'mc-x101',
    name: 'MC-X101',
    kind: '10G media and wavelength converter',
    text: 'Connects 10G Base-T and 10G SFP+ segments, or converts 850 / 1310 / 1550 nm to 1310 / 1550 nm or WDM wavelengths.',
    specs: ['Copper 10M–10G auto-negotiation', '10G Base-SR / LR / ER / ZR optics (up to 80 km)', 'LFP, loopback per port, 10 KB MTU', 'Fan-less, 5 W', '73.6 × 20 × 103 mm'],
  },
  {
    id: 'mc-g101',
    name: 'MC-G101',
    kind: 'Gigabit media and wavelength converter',
    text: 'Media converter mode (copper to fibre) or SFP wavelength-converter mode, selected by DIP switch.',
    specs: ['10/100BASE-TX/1000BASE-T → 100Base-FX/1000BASE-X', 'LFP, loopback per port, flow control', '10240-byte MTU', 'Fan-less, passive cooling', '75 × 25 × 103 mm'],
  },
  {
    id: 'mc-c101',
    name: 'MC-C101',
    kind: 'Fast Ethernet media converter',
    text: 'Exchanges short-distance twisted-pair signals with long-distance optical signals for the last mile of fibre.',
    specs: ['10/100BASE-TX → 100Base-FX', 'Auto-negotiation and bypass mode', '1552-byte MTU', '2 W, fan-less', '70 × 26 × 105 mm'],
  },
]
// [site] all four: desktop, DIN rail, wall and rack mounting; FCC/CE Class A; IEC 62368-1; RoHS & REACH
export const converterCommon = ['Desktop, DIN rail, wall and rack mounting', 'FCC / CE Class A', 'IEC 62368-1', 'RoHS & REACH']

// [site] product categories with no products listed yet: shown as lines, without invented models.
export const lines = [
  { name: 'Optical transceivers', text: '10G to 400G & beyond. Optical transceivers, built for speed. Plug. Play. Perform.' },
  { name: 'Ethernet switches', text: 'Ethernet switches that aggregate, distribute, and steer traffic across your WDM infrastructure.' },
  { name: 'Network management', text: 'Network visibility. Remote control. See your entire network. Control it from anywhere.' },
]

// ---------------------------------------------------------------------------------------
// Solutions. [site] solution pages: intro and the four "Why choose" points.
export const solutions = [
  {
    id: 'dci',
    name: 'Data center interconnect',
    lead: 'Scalable, reliable and efficient connectivity between distributed data centers.',
    points: ['100G, 200G, 400G and future network evolution', 'Scalable network architecture', 'Low-latency reliable connectivity', 'Third-party hardware and alien wavelengths'],
    uses: ['UTP1800', 'T4QEH / T4QH', 'OMD48 / 96'],
    url: 'https://optikwave.com/data-center-interconnect-solution/',
  },
  {
    id: 'backbone',
    name: 'Telecom backbone',
    lead: 'Carrier-grade optical transport for metro, regional and backbone networks.',
    points: ['Redundant power architecture', 'Long-distance optical transmission', 'Flexible DWDM architecture', 'Ethernet, optical transport and next-generation services'],
    uses: ['UTP1800 / UTP1200', 'TWSS ROADM', 'OA · EDFA'],
    url: 'https://optikwave.com/telecom-backbone-network-solution/',
  },
  {
    id: 'transport',
    name: 'High-speed optical transport',
    lead: 'Scalable networks for future bandwidth requirements.',
    points: ['100G, 200G and 400G transmission', 'Multi-service, multi-rate support', 'Modular network expansion', 'Future-ready optical architecture'],
    uses: ['UTP1800', 'Coherent transponders', 'M20DH muxponder'],
    url: 'https://optikwave.com/high-speed-optical-transport-solution/',
  },
  {
    id: 'access',
    name: 'Optical access',
    lead: 'Efficient connections between service providers, users and connected devices.',
    points: ['Flexible fibre access architecture', 'Integration with access and wireless equipment', 'Stable broadband signal transmission', 'Simpler deployment'],
    uses: ['UTP1200', 'Media converters'],
    url: 'https://optikwave.com/optical-access-network-solution/',
  },
  {
    id: 'enterprise',
    name: 'Enterprise fibre connectivity',
    lead: 'From traditional copper networks to high-performance optical infrastructure.',
    points: ['Copper-to-fibre migration without replacing equipment', 'Fast Ethernet to 10G', 'Desktop, wall, rack and industrial installs', 'Built-in testing and troubleshooting'],
    uses: ['MC-C101 / G101 / X101'],
    url: 'https://optikwave.com/enterprise-fiber-connectivity-solution/',
  },
  {
    id: 'protection',
    name: 'Protection & monitoring',
    lead: 'Higher availability and reliability across mission-critical optical networks.',
    points: ['Optical line protection', 'Real-time performance monitoring and fault analysis', 'Optical amplification for long distance', 'Telecom, data center and enterprise grade'],
    uses: ['OLP', 'OCM', 'OTDR', 'OA · EDFA'],
    url: 'https://optikwave.com/optical-network-protection-monitoring-solution/',
  },
]

// [site] about-us "Company Advantages"
export const advantages = [
  { title: 'Quality assurance', text: 'Factory acceptance testing and product validation help ensure equipment meets defined specifications and project requirements.', img: 'quality-control' },
  { title: 'Technical support', text: 'Our Singapore-based technical team provides solution guidance, deployment assistance, and network support, including 24/7 local technical support.', img: 'testing-center' },
  { title: 'Global delivery', text: 'Singapore-based operations, regional inventory, English-language documentation, and local RMA support help serve customers across international markets.', img: 'manufacturing' },
]

// [site] partners page
export const partner = {
  lead: 'OptikWave is building a global network of system integrators, resellers, and technology partners to bring open, scalable optical transport solutions to operators, data centers, and enterprises worldwide.',
  benefits: [
    { title: 'Margins and deal registration', text: 'Protect your pipeline with deal registration, competitive partner pricing, and margin protection on registered opportunities.' },
    { title: 'Training and certification', text: 'Access product training, lab resources, and certification programs to build your team’s optical networking expertise.' },
    { title: 'Demo equipment and marketing', text: 'Receive demo units, co-branded collateral, and marketing development funds to help you generate demand.' },
    { title: 'Dedicated partner manager', text: 'Get a named partner manager who understands your business and helps you navigate technical, commercial, and logistical challenges.' },
  ],
  steps: [
    { title: 'Apply', text: 'Submit your application online or contact our partner team.' },
    { title: 'Onboard', text: 'Complete technical training and certification, receive access to partner portal.' },
    { title: 'Sell', text: 'Register deals, access demo equipment, and work with your partner manager to close business.' },
  ],
  lookingFor: [
    'System integrators with telecom or data center expertise',
    'Resellers serving enterprise, government, or operator customers',
    'Technology partners with complementary optical networking solutions',
    'Regional distributors with logistics and support capabilities',
  ],
}

// [site] blog and news posts (titles as published; links to the original posts)
export const insights = [
  { title: 'What Is DWDM Technology and How Does It Improve Optical Network Capacity?', slug: 'what-is-dwdm-technology-and-how-does-it-improve-optical-network-capacity', img: 'blog-1' },
  { title: 'Understanding 400G Optical Transmission: The Future of High-Speed Networks', slug: 'understanding-400g-optical-transmission-the-future-of-high-speed-networks', img: 'blog-2' },
  { title: 'The Evolution of Optical Networks Toward 400G and Beyond', slug: 'the-evolution-of-optical-networks-toward-400g-and-beyond', img: 'blog-3' },
  { title: 'Data Center Interconnect Becomes a Key Infrastructure for Next-Generation Networks', slug: 'data-center-interconnect-becomes-a-key-infrastructure-for-next-generation-networks', img: 'news-1' },
  { title: 'AI Data Center Growth Accelerates Demand for High-Speed Optical Connectivity', slug: 'ai-data-center-growth-accelerates-demand-for-high-speed-optical-connectivity', img: 'news-2' },
  { title: 'Optical Fiber vs Copper Cable: Why Modern Networks Are Moving Toward Fiber Connectivity', slug: 'optical-fiber-vs-copper-cable-why-modern-networks-are-moving-toward-fiber-connectivity', img: 'news-3' },
].map((p) => ({ ...p, url: `https://optikwave.com/${p.slug}/` }))

// ---------------------------------------------------------------------------------------
// Capacity planner. Inputs from the [brochure]: line rates and their channel grid
// (800G and 400G coherent on 100 GHz; 200G on 50 GHz), the wavelength range
// 191.3–196.1 THz, and the OMD40 / 48 / 96 MUX options.
export const BAND_GHZ = Math.round((196.1 - 191.3) * 1000) // 4800 GHz
export const rates = [
  { id: '800', label: '800G', gbps: 800, gridGHz: 100, board: 'T4QEH / T8EH' },
  { id: '400', label: '400G', gbps: 400, gridGHz: 100, board: 'T4QH / T2QQH' },
  { id: '200', label: '200G', gbps: 200, gridGHz: 50, board: 'T4DH / T2DH / M20DH' },
] as const
export const muxes = [40, 48, 96] as const

// Channels that fit: limited by the MUX and by the band divided by the grid.
export function plan(rateId: string, mux: number) {
  const r = rates.find((x) => x.id === rateId) ?? rates[0]
  const fit = Math.floor(BAND_GHZ / r.gridGHz)
  const channels = Math.min(mux, fit)
  return { rate: r, channels, limitedBy: mux <= fit ? 'mux' : 'band', fit, totalGbps: channels * r.gbps }
}
export const formatCapacity = (gbps: number) => (gbps >= 1000 ? `${(gbps / 1000).toFixed(gbps % 1000 ? 1 : 0)} Tb/s` : `${gbps} Gb/s`)
