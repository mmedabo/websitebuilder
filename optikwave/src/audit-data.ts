// Review of optikwave.com as crawled in November 2026. Copies of every page are in reference/optikwave/.
// Each finding names the page, what a visitor sees, and how the concept handles it.

export type Finding = { area: string; page: string; url: string; seen: string; impact: string; concept: string; level: 'Fix first' | 'Fix soon' | 'Polish' }

const SITE = 'https://optikwave.com'

export const findings: Finding[] = [
  {
    level: 'Fix first',
    area: 'Products',
    page: 'UTP 1200 and UTP 1800 product pages',
    url: `${SITE}/product/utp-1800/`,
    seen: 'The two flagship platform pages show media-converter feature text, for example "Supports SR4 to LR4/ER4 Conversion" and "Supports LR1 to LR4 Conversion".',
    impact: 'A CTO who opens the flagship product sees the wrong product. The real UTP data exists only in the brochure.',
    concept: 'The UTP series section uses the brochure data: five chassis, their slots, size, power, environment and capacity, and 17 service boards.',
  },
  {
    level: 'Fix first',
    area: 'Products',
    page: 'MC-X101 product page',
    url: `${SITE}/product/mc-x101/`,
    seen: 'The page says "Please consult with Apeiro network technical support". The spec list says "Low power consumption 5 Walt".',
    impact: 'Another vendor name on a product page raises questions about the product origin. The typo reads as careless.',
    concept: 'Converter specs are rewritten as short spec lines with the OptikWave name only, and "5 W".',
  },
  {
    level: 'Fix first',
    area: 'Catalogue',
    page: 'Optical transceiver, Ethernet switch and NMS categories',
    url: `${SITE}/optical-transceiver/`,
    seen: 'Each category page has a filter panel but no products.',
    impact: 'Empty categories in the main menu suggest a small range or an unfinished site.',
    concept: 'These lines appear as "Also in the catalogue" with their tagline and a direct route to sales, until the models are listed.',
  },
  {
    level: 'Fix first',
    area: 'Forms',
    page: 'Every product page (enquiry form)',
    url: `${SITE}/product/utp-1200/`,
    seen: 'The enquiry form contains the Gravity Forms setup note "Important: Delete this tip before you publish the form", and a field with the options "Null 02" and "Option 03".',
    impact: 'This is the form a buyer uses to ask for a price. Placeholder text at that moment costs trust.',
    concept: 'Every enquiry goes to sales@optikwave.com with a pre-filled subject. The capacity planner adds the chosen design to the subject.',
  },
  {
    level: 'Fix soon',
    area: 'Catalogue',
    page: 'Product category filters',
    url: `${SITE}/media-converter/`,
    seen: 'Filter labels show in Chinese on the English site, for example "上联端口类型" (uplink port type).',
    impact: 'Visitors who do not read Chinese cannot use the filter.',
    concept: 'Boards are filtered by type (coherent or optical layer) with English labels and a count per filter.',
  },
  {
    level: 'Fix soon',
    area: 'SEO',
    page: 'High-speed optical transport solution',
    url: `${SITE}/high-speed-optical-transport-solution/`,
    seen: 'The page title in the browser tab and in search results is "How to Build a Reliable Campus Network Infrastructure?".',
    impact: 'Search engines show a campus-network title for a transport solution. Clicks go down.',
    concept: 'Each solution has one name, used for the heading, the link text and the title.',
  },
  {
    level: 'Fix soon',
    area: 'Contact',
    page: 'Contact page WhatsApp link',
    url: `${SITE}/contact-us/`,
    seen: 'The WhatsApp link uses the number "+656957 5728", with a "+" and a space.',
    impact: 'WhatsApp click-to-chat links expect the number as digits only. The link may not open a chat.',
    concept: 'The concept shows email and phone. The WhatsApp link can return in the format 6569575728 once the team confirms the number.',
  },
  {
    level: 'Polish',
    area: 'Resources',
    page: 'Datasheet page',
    url: `${SITE}/datasheet/`,
    seen: 'The page offers one file: the UTP brochure as a 25 MB PowerPoint file.',
    impact: 'A large PPTX is slow to open on a phone and hard to forward. Engineers expect a PDF datasheet per product.',
    concept: 'Ten web datasheets, one per chassis, one for the service boards and one per converter. Each prints to a short A4 PDF (two or three pages) and carries its source.',
  },
  {
    level: 'Polish',
    area: 'Products',
    page: 'MC-G101 product page',
    url: `${SITE}/product/mc-g101/`,
    seen: 'The front-panel drawing carries the brand "APEIRO NETWORKS".',
    impact: 'Same question as on MC-X101: whose product is this?',
    concept: 'The concept uses the OptikWave product photos only. A new panel drawing is on the content list.',
  },
]

// What already works and the concept keeps.
export const strengths = [
  'Clear positioning: "Global optical networking vendor delivering open optical transport to every user".',
  'Six solution pages with specific "Why choose" points.',
  'A detailed UTP brochure: chassis, boards, client services and environment figures.',
  'A concrete partner program: deal registration, training, demo units and a named partner manager.',
  'Good product photography of the UTP chassis, boards and converters.',
]

// What the concept needs from OptikWave before it can go live.
export const contentNeeds = [
  'Confirm the UTP1200 and UTP1800 figures taken from brochure v1.3.',
  'Models and specs for optical transceivers, Ethernet switches and the NMS.',
  'A decision on each review note in the web datasheets (model codes, units, typos).',
  'Office address and the WhatsApp number in digits only.',
  'Customer references or case studies the team can name in public.',
  'Approval of the DWDM explanations and the capacity-planner wording by engineering.',
]
