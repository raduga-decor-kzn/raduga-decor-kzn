export type AppMode = 'renovation' | 'construction';

export type ServiceScope = 'material' | 'turnkey' | 'design_pack';

export type TexturePattern =
  | 'travertine'
  | 'venetian'
  | 'microcement'
  | 'silk'
  | 'lime'
  | 'silicone_plaster'
  | 'arch_concrete'
  | 'thermo_ash'
  | 'slate_stone';

export interface MaterialItem {
  id: string;
  mode: AppMode;
  name: string;
  subtitle: string;
  description: string;
  zones: string;
  durability: string;
  leadTime: string;
  priceMaterialPerSqm: number;
  priceTurnkeyPerSqm: number;
  priceDesignPackPerSqm: number;
  image?: string;
  swatchGradient: string;
  pbr: {
    color: string;
    secondaryColor: string;
    roughness: number;
    metalness: number;
    bumpScale: number;
    clearcoat?: number;
    sheen?: number;
    pattern: TexturePattern;
    repeatX: number;
    repeatY: number;
  };
}

export interface PricingRow {
  id: string;
  mode: AppMode;
  title: string;
  scope: string;
  priceLabel: string;
  duration: string;
  note: string;
}

export interface ProjectItem {
  id: string;
  mode: AppMode;
  title: string;
  location: string;
  areaSqm: number;
  duration: string;
  materialUsed: string;
  budgetLabel: string;
  summary: string;
  image?: string;
  accentGradient: string;
}

export const COMPANY_INFO = {
  name: 'Радуга Декор',
  city: 'Казань',
  address: 'ул. Калинина, 60',
  district: 'Вахитовский район, м. Суконная слобода',
  phonePrimary: '+7 (939) 110-32-73',
  phonePrimaryHref: 'tel:+79391103273',
  whatsappDigits: '79391103273',
  phoneSecondary: '+7 (919) 638-29-56',
  phoneSecondaryHref: 'tel:+79196382956',
  hoursWeekdays: 'Пн–Пт: 10:00–19:00',
  hoursSaturday: 'Сб: 10:00–16:00',
  hoursSunday: 'Вс: выходной',
  twoGisUrl: 'https://2gis.ru/kazan/firm/70000001090828620',
  heroImageRenovation: '/src/assets/images/hero_room_ultra_v2_1797961277685.jpg',
  heroImageRenovationDetail: '/src/assets/images/hero_room_detail_v2_1797961278243.jpg',
  heroImageConstruction: '/src/assets/images/hero_house_construction_1797960510726.jpg',
  showroomImage: '/src/assets/images/showroom_decor_samples_1797960514257.jpg',
} as const;

export const MATERIALS: MaterialItem[] = [
  {
    id: 'travertine-mineral',
    mode: 'renovation',
    name: 'Травертин минеральный',
    subtitle: 'Матовая каменная фактура',
    description:
      'Повторяет рисунок пилёного известняка. Хорошо держит бытовые касания, скрывает мелкие неровности стен и мягко рассеивает дневной свет.',
    zones: 'Гостиная, прихожая, лестница',
    durability: '15+ лет',
    leadTime: '3–5 дней',
    priceMaterialPerSqm: 1450,
    priceTurnkeyPerSqm: 3450,
    priceDesignPackPerSqm: 4100,
    image: '/src/assets/images/hero_room_ultra_v2_1797961277685.jpg',
    swatchGradient: 'linear-gradient(135deg, #d7c7b0 0%, #c1ad92 52%, #e6dac8 100%)',
    pbr: {
      color: '#d8c8b2',
      secondaryColor: '#b7a387',
      roughness: 0.78,
      metalness: 0.02,
      bumpScale: 0.045,
      pattern: 'travertine',
      repeatX: 2.2,
      repeatY: 1.8,
    },
  },
  {
    id: 'microcement-matte',
    mode: 'renovation',
    name: 'Микроцемент матовый',
    subtitle: 'Бесшовное покрытие для влажных зон',
    description:
      'Не боится воды и перепадов температуры после защитного лака. Подходит для стен, санузлов, фартука кухни и душевых без затирки.',
    zones: 'Ванная, кухня, коридор',
    durability: '15+ лет',
    leadTime: '4–6 дней',
    priceMaterialPerSqm: 2150,
    priceTurnkeyPerSqm: 4850,
    priceDesignPackPerSqm: 5600,
    image: '/src/assets/images/material_microcement_wall_1797960511431.jpg',
    swatchGradient: 'linear-gradient(135deg, #98948d 0%, #7f7b74 55%, #b1ada5 100%)',
    pbr: {
      color: '#9c978f',
      secondaryColor: '#78736b',
      roughness: 0.68,
      metalness: 0.04,
      bumpScale: 0.032,
      clearcoat: 0.12,
      pattern: 'microcement',
      repeatX: 2.0,
      repeatY: 1.6,
    },
  },
  {
    id: 'venetian-silk',
    mode: 'renovation',
    name: 'Венецианская штукатурка',
    subtitle: 'Тонкий глянец и глубина цвета',
    description:
      'Многослойное нанесение кельмой с мягким переливом под углом. В спокойных песочных и жемчужных оттенках визуально расширяет комнату.',
    zones: 'Спальня, гостиная, холл',
    durability: '20+ лет',
    leadTime: '4–7 дней',
    priceMaterialPerSqm: 1750,
    priceTurnkeyPerSqm: 3950,
    priceDesignPackPerSqm: 4650,
    image: '/src/assets/images/material_venetian_silk_1797960512276.jpg',
    swatchGradient: 'linear-gradient(135deg, #dfd4c5 0%, #c6b59f 48%, #eee6da 100%)',
    pbr: {
      color: '#ddd2c2',
      secondaryColor: '#bea98e',
      roughness: 0.36,
      metalness: 0.06,
      bumpScale: 0.02,
      clearcoat: 0.38,
      pattern: 'venetian',
      repeatX: 1.8,
      repeatY: 1.4,
    },
  },
  {
    id: 'silk-pearl',
    mode: 'renovation',
    name: 'Мокрый шёлк',
    subtitle: 'Бархатистое свечение при боковом свете',
    description:
      'Лёгкое моющееся покрытие с деликатным перламутровым отражением. Меняет тон от утреннего света к вечернему тёплому сценарию.',
    zones: 'Спальня, кабинет, детская',
    durability: '10+ лет',
    leadTime: '2–3 дня',
    priceMaterialPerSqm: 980,
    priceTurnkeyPerSqm: 2350,
    priceDesignPackPerSqm: 2900,
    swatchGradient: 'linear-gradient(135deg, #e7e1d8 0%, #cfc6b9 55%, #f3efe9 100%)',
    pbr: {
      color: '#e2dcd3',
      secondaryColor: '#c3b9ab',
      roughness: 0.42,
      metalness: 0.14,
      bumpScale: 0.015,
      sheen: 0.65,
      pattern: 'silk',
      repeatX: 2.0,
      repeatY: 1.5,
    },
  },
  {
    id: 'lime-mineral',
    mode: 'renovation',
    name: 'Известковая краска',
    subtitle: 'Глубокоматовая природная фактура',
    description:
      'Дышащее минеральное покрытие с лёгкими облачными переходами без пластикового блеска. Легко обновляется локально без стыков.',
    zones: 'Вся квартира, спальня, потолок',
    durability: '12+ лет',
    leadTime: '2–4 дня',
    priceMaterialPerSqm: 790,
    priceTurnkeyPerSqm: 1950,
    priceDesignPackPerSqm: 2450,
    swatchGradient: 'linear-gradient(135deg, #ece8df 0%, #d8d1c5 55%, #f5f2ec 100%)',
    pbr: {
      color: '#eae6dd',
      secondaryColor: '#d0c8bb',
      roughness: 0.92,
      metalness: 0.0,
      bumpScale: 0.018,
      pattern: 'lime',
      repeatX: 2.4,
      repeatY: 1.8,
    },
  },
  {
    id: 'silicone-facade',
    mode: 'construction',
    name: 'Силиконовая фасадная штукатурка',
    subtitle: 'Морозостойкая система «мокрый фасад»',
    description:
      'Рассчитана на климат Татарстана: не впитывает влагу, самоочищается дождём и не трескается при переходах через ноль.',
    zones: 'Фасад дома, цокольная зона',
    durability: '25+ лет',
    leadTime: '12–20 дней',
    priceMaterialPerSqm: 1650,
    priceTurnkeyPerSqm: 4450,
    priceDesignPackPerSqm: 5100,
    image: '/src/assets/images/hero_house_construction_1797960510726.jpg',
    swatchGradient: 'linear-gradient(135deg, #e5e1d8 0%, #d0cbc0 55%, #f0ede7 100%)',
    pbr: {
      color: '#e2ddd4',
      secondaryColor: '#c9c3b8',
      roughness: 0.88,
      metalness: 0.0,
      bumpScale: 0.052,
      pattern: 'silicone_plaster',
      repeatX: 3.0,
      repeatY: 2.0,
    },
  },
  {
    id: 'slate-porcelain',
    mode: 'construction',
    name: 'Сланец керамогранитный',
    subtitle: 'Крупноформатные фасадные плиты',
    description:
      'Монтаж на скрытую алюминиевую подсистему с вентилируемым зазором. Чёткая геометрия швов, нулевой уход и строгий графитовый оттенок.',
    zones: 'Вентилируемый фасад, колонны',
    durability: '40+ лет',
    leadTime: '18–28 дней',
    priceMaterialPerSqm: 3400,
    priceTurnkeyPerSqm: 7900,
    priceDesignPackPerSqm: 8800,
    image: '/src/assets/images/material_facade_stone_1797960512922.jpg',
    swatchGradient: 'linear-gradient(135deg, #4f5861 0%, #373f47 55%, #66707a 100%)',
    pbr: {
      color: '#46505a',
      secondaryColor: '#2f3740',
      roughness: 0.62,
      metalness: 0.08,
      bumpScale: 0.04,
      pattern: 'slate_stone',
      repeatX: 2.4,
      repeatY: 1.6,
    },
  },
  {
    id: 'arch-concrete-facade',
    mode: 'construction',
    name: 'Архитектурный бетон',
    subtitle: 'Тонкослойный фасадный декор',
    description:
      'Передаёт фактуру монолитной опалубки с минимальной нагрузкой на стены. Подходит для домов с плоской кровлей и большими окнами.',
    zones: 'Фасад, входная группа, терраса',
    durability: '30+ лет',
    leadTime: '14–22 дня',
    priceMaterialPerSqm: 2350,
    priceTurnkeyPerSqm: 5600,
    priceDesignPackPerSqm: 6400,
    swatchGradient: 'linear-gradient(135deg, #b5b7b8 0%, #929699 52%, #c9cbcc 100%)',
    pbr: {
      color: '#aeb2b5',
      secondaryColor: '#8c9195',
      roughness: 0.76,
      metalness: 0.03,
      bumpScale: 0.038,
      pattern: 'arch_concrete',
      repeatX: 2.2,
      repeatY: 1.6,
    },
  },
  {
    id: 'thermo-ash-cladding',
    mode: 'construction',
    name: 'Термоясень планкен',
    subtitle: 'Стабилизированное дерево для улицы',
    description:
      'Древесина после термообработки при 215°C не ведёт от сырости. Даёт тёплый контраст рядом со светлой штукатуркой и стеклом.',
    zones: 'Акцентные зоны, подшивка свесов',
    durability: '25+ лет',
    leadTime: '10–16 дней',
    priceMaterialPerSqm: 3100,
    priceTurnkeyPerSqm: 6450,
    priceDesignPackPerSqm: 7200,
    swatchGradient: 'linear-gradient(135deg, #9d6d43 0%, #7c512d 55%, #b6875b 100%)',
    pbr: {
      color: '#996a42',
      secondaryColor: '#6f4828',
      roughness: 0.64,
      metalness: 0.02,
      bumpScale: 0.048,
      pattern: 'thermo_ash',
      repeatX: 2.0,
      repeatY: 2.0,
    },
  },
];

export const PRICING_ROWS: PricingRow[] = [
  {
    id: 'ren-1',
    mode: 'renovation',
    title: 'Подбор и поставка материалов',
    scope: 'Выкрасы в салоне на ул. Калинина, 60, расчёт расхода с запасом 7%, колеровка',
    priceLabel: 'от 790 ₽/м²',
    duration: '1–2 дня',
    note: 'Замер по Казани бесплатно при заказе',
  },
  {
    id: 'ren-2',
    mode: 'renovation',
    title: 'Декоративная штукатурка под ключ',
    scope: 'Грунт глубокого проникновения, подложка, нанесение 2–3 слоёв, защитный воск',
    priceLabel: 'от 2 350 ₽/м²',
    duration: '3–7 дней',
    note: 'Фиксируется в смете до начала работ',
  },
  {
    id: 'ren-3',
    mode: 'renovation',
    title: 'Микроцемент для ванной и пола',
    scope: 'Гидроизоляция, армирующая сетка, базовый и финишный слои, 2K-лак',
    priceLabel: 'от 4 850 ₽/м²',
    duration: '5–8 дней',
    note: 'Подходит для душевых зон без поддона',
  },
  {
    id: 'ren-4',
    mode: 'renovation',
    title: 'Комплексная отделка квартиры',
    scope: 'Подготовка стен, малярные работы, покраска и декоративные акценты по проекту',
    priceLabel: 'от 14 500 ₽/м²',
    duration: 'от 6 недель',
    note: 'Договор, график этапов и фотоотчёт',
  },
  {
    id: 'con-1',
    mode: 'construction',
    title: 'Коробка дома (газобетон / керамика)',
    scope: 'Фундаментная плита, кладка стен, перекрытия, плоская или скатная кровля',
    priceLabel: 'от 42 000 ₽/м²',
    duration: '3–5 мес.',
    note: 'По проекту и геологии участка',
  },
  {
    id: 'con-2',
    mode: 'construction',
    title: 'Тёплый контур с фасадом',
    scope: 'Окна в пол, утепление, силиконовая штукатурка или планкен, отмостка',
    priceLabel: 'от 58 000 ₽/м²',
    duration: '5–7 мес.',
    note: 'Готовность к инженерным сетям',
  },
  {
    id: 'con-3',
    mode: 'construction',
    title: 'Фасадные работы отдельно',
    scope: 'Утепление, армирование, декоративная штукатурка, керамогранит или термоясень',
    priceLabel: 'от 4 450 ₽/м²',
    duration: '12–28 дней',
    note: 'Собственные леса и проверка тепловизором',
  },
  {
    id: 'con-4',
    mode: 'construction',
    title: 'Дом с чистовой отделкой под ключ',
    scope: 'Строительство, инженерия, интерьерный декор и подбор покрытий в салоне',
    priceLabel: 'от 79 000 ₽/м²',
    duration: '8–11 мес.',
    note: 'Одна команда от фундамента до стен',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'proj-atlantis',
    mode: 'renovation',
    title: 'Квартира 118 м² с травертином',
    location: 'Казань, ЖК Atlantis Deluxe',
    areaSqm: 118,
    duration: '14 дней на декор',
    materialUsed: 'Травертин минеральный + известковая краска',
    budgetLabel: '465 000 ₽',
    summary:
      'Сделали единое светлое пространство кухни-гостиной и коридора без видимых стыков, с теневым плинтусом и тёплой подсветкой ниш.',
    image: '/src/assets/images/hero_room_ultra_v2_1797961277685.jpg',
    accentGradient: 'linear-gradient(145deg, #ddd0bd 0%, #bfa98e 100%)',
  },
  {
    id: 'proj-savin',
    mode: 'renovation',
    title: 'Ванная и прихожая в микроцементе',
    location: 'Казань, ЖК Savin House',
    areaSqm: 44,
    duration: '7 дней',
    materialUsed: 'Микроцемент матовый с латунным профилем',
    budgetLabel: '218 000 ₽',
    summary:
      'Заменили крупноформатную плитку бесшовным покрытием во влажной зоне. Поверхность легко моется и не темнеет по швам.',
    image: '/src/assets/images/material_microcement_wall_1797960511431.jpg',
    accentGradient: 'linear-gradient(145deg, #9f9b93 0%, #736e66 100%)',
  },
  {
    id: 'proj-clover',
    mode: 'renovation',
    title: 'Гостиная в венецианской штукатурке',
    location: 'Казань, ЖК Clover House',
    areaSqm: 62,
    duration: '8 дней',
    materialUsed: 'Венецианская штукатурка + мокрый шёлк',
    budgetLabel: '245 000 ₽',
    summary:
      'Подобрали три пробных выкраса под вечерний свет в квартире, согласовали тон и нанесли финиш вручную в три слоя.',
    image: '/src/assets/images/material_venetian_silk_1797960512276.jpg',
    accentGradient: 'linear-gradient(145deg, #e1d6c8 0%, #c0ae96 100%)',
  },
  {
    id: 'proj-matyushino',
    mode: 'construction',
    title: 'Дом 210 м² с террасой',
    location: 'Боровое Матюшино, пригород Казани',
    areaSqm: 210,
    duration: '7 месяцев',
    materialUsed: 'Силиконовая штукатурка + термоясень',
    budgetLabel: '12,6 млн ₽',
    summary:
      'Возвели двухэтажный дом с плоской кровлей, консольным балконом и панорамным остеклением. Все узлы утепления проверены зимой.',
    image: '/src/assets/images/hero_house_construction_1797960510726.jpg',
    accentGradient: 'linear-gradient(145deg, #52616e 0%, #2a3641 100%)',
  },
  {
    id: 'proj-salmachi',
    mode: 'construction',
    title: 'Комбинированный фасад коттеджа',
    location: 'Казань, пос. Салмачи',
    areaSqm: 245,
    duration: '24 дня',
    materialUsed: 'Сланец керамогранит + штукатурка + планкен',
    budgetLabel: '1,48 млн ₽',
    summary:
      'Связали три фактуры в строгом ритме швов с выводом подсветки по карнизу. Учли дренаж и снеговую нагрузку на отмостке.',
    image: '/src/assets/images/material_facade_stone_1797960512922.jpg',
    accentGradient: 'linear-gradient(145deg, #4b555f 0%, #2d343b 100%)',
  },
  {
    id: 'proj-kovali',
    mode: 'construction',
    title: 'Подбор материалов для виллы 185 м²',
    location: 'Песчаные Ковали',
    areaSqm: 185,
    duration: '10 дней на комплектацию',
    materialUsed: 'Архитектурный бетон + травертин внутри',
    budgetLabel: '1,12 млн ₽',
    summary:
      'Укомплектовали фасад и основные стены первого этажа из одной линейки тонов, чтобы переход из гостиной на террасу выглядел цельным.',
    image: '/src/assets/images/showroom_decor_samples_1797960514257.jpg',
    accentGradient: 'linear-gradient(145deg, #c9c7c2 0%, #999791 100%)',
  },
];

export const SCOPE_LABELS: Record<ServiceScope, string> = {
  material: 'Только материал',
  turnkey: 'Материал + работа',
  design_pack: 'Под ключ с выкрасами',
};

export function calculateEstimate(
  material: MaterialItem,
  areaSqm: number,
  scope: ServiceScope
): { min: number; max: number; unitPrice: number } {
  const safeArea = Math.max(1, Math.min(5000, Math.round(areaSqm)));
  const unitPrice =
    scope === 'material'
      ? material.priceMaterialPerSqm
      : scope === 'turnkey'
        ? material.priceTurnkeyPerSqm
        : material.priceDesignPackPerSqm;

  const base = safeArea * unitPrice;
  const min = Math.round((base * 0.94) / 1000) * 1000;
  const max = Math.round((base * 1.12) / 1000) * 1000;
  return { min: Math.max(1000, min), max: Math.max(min + 1000, max), unitPrice };
}

export function formatRub(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(Math.round(value)) + ' ₽';
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${COMPANY_INFO.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

export function buildCalculationMessage(params: {
  mode: AppMode;
  materialName: string;
  areaSqm: number;
  scope: ServiceScope;
  estimatedMin: number;
  estimatedMax: number;
  customerName?: string;
  phone?: string;
  comment?: string;
  leadId?: string;
}): string {
  const modeLabel = params.mode === 'construction' ? 'Строительство и фасад' : 'Ремонт и декор';
  const lines = [
    `Здравствуйте! Интересует расчёт в «Радуга Декор».`,
    `Направление: ${modeLabel}`,
    `Материал: ${params.materialName}`,
    `Формат: ${SCOPE_LABELS[params.scope]}`,
    `Площадь: ${params.areaSqm} м²`,
    `Ориентир бюджета: ${formatRub(params.estimatedMin)} – ${formatRub(params.estimatedMax)}`,
  ];
  if (params.customerName) lines.push(`Имя: ${params.customerName}`);
  if (params.phone) lines.push(`Телефон: ${params.phone}`);
  if (params.comment) lines.push(`Комментарий: ${params.comment}`);
  if (params.leadId) lines.push(`Номер заявки: ${params.leadId.slice(0, 8)}`);
  return lines.join('\n');
}
