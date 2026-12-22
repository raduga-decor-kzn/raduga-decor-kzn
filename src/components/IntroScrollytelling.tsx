import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, COMPANY_INFO, type AppMode } from '../data/catalog';
import { BrandLogo } from './BrandLogo';

interface IntroScrollytellingProps {
  mode: AppMode;
  onModeChange: (nextMode: AppMode) => void;
}

interface StoryStep {
  index: string;
  label: string;
  title: string;
  description: string;
  specLine: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
}

const RENOVATION_STEPS: StoryStep[] = [
  {
    index: '01',
    label: 'Фактура и естественный свет',
    title: 'Покрытие, которое раскрывается в течение дня',
    description:
      'Минеральный травертин и венецианские штукатурки San Marco не дают пластикового блеска. Утром стена выглядит спокойной и матовой, а при косом вечернем свете проявляет глубину и ручную работу мастера.',
    specLine: 'Толщина слоя 1,2–2,5 мм · Служба 15–20 лет · Экологичная минеральная база',
    image: COMPANY_INFO.heroImageRenovation,
    imageAlt: 'Минималистичная гостиная с декоративным травертином и естественным светом',
    imageCaption: 'Травертин минеральный · боковой дневной свет и теневой зазор',
  },
  {
    index: '02',
    label: 'Узлы, ниши и примыкания',
    title: 'Чистые линии без плинтусов и лишних швов',
    description:
      'Стык декоративной штукатурки со скрытой LED-подсветкой, латунным профилем и тёмным дубом определяет уровень ремонта. Все примыкания, откосы и углы собираем до нанесения финишного слоя.',
    specLine: 'LED-профиль 2700K · Матовая латунь · Теневой плинтус и ровная геометрия',
    image: COMPANY_INFO.heroImageRenovationDetail,
    imageAlt: 'Крупный план угла стены из травертина с латунной планкой и скрытой подсветкой',
    imageCaption: 'Примыкание травертина, матовой латуни и дубовой полки',
  },
  {
    index: '03',
    label: 'Влажные зоны без плитки',
    title: 'Бесшовный микроцемент для ванных и кухни',
    description:
      'Покрытие выдерживает воду, пар и уборку после полимеризации защитным двухкомпонентным лаком. Никаких потемневших швов затирки — стена и ниша читаются как единый каменный объём.',
    specLine: '2K защитный лак · Гидроизоляция основания · Срок нанесения 4–6 дней',
    image: '/src/assets/images/material_microcement_wall_1797960511431.jpg',
    imageAlt: 'Бесшовный серый микроцемент с латунным профилем и каменной столешницей',
    imageCaption: 'Микроцемент матовый · санузлы, душевые и кухонные фартуки',
  },
  {
    index: '04',
    label: 'Живой подбор и честная смета',
    title: 'Сначала выкрасы и 3D-примерка, потом работы',
    description:
      'В салоне на ул. Калинина, 60 собраны реальные планшеты штукатурки, краски и полов VINILAM. Вы сравниваете оттенок рядом с вашим полом, утверждаете цену за м² и только после этого фиксируем график.',
    specLine: 'Бесплатный замер при заказе · Смета до закупки · Казань и пригород',
    image: COMPANY_INFO.showroomImage,
    imageAlt: 'Образцы декоративных материалов в салоне Радуга Декор в Казани',
    imageCaption: 'Салон «Радуга Декор» · живые образцы при естественном свете',
  },
];

const CONSTRUCTION_STEPS: StoryStep[] = [
  {
    index: '01',
    label: 'Архитектура и посадка',
    title: 'Современные дома с чистыми пропорциями',
    description:
      'Строим загородные дома под климат Татарстана: продуманная толщина стен, монолитная плита, плоская или скатная кровля и панорамные окна без теплопотерь. Каждый узел привязан к геологии участка.',
    specLine: 'Газобетон / керамика · Фундаментная плита · Срок коробки 3–5 мес.',
    image: COMPANY_INFO.heroImageConstruction,
    imageAlt: 'Современный двухэтажный дом с плоской кровлей и террасой из термоясеня',
    imageCaption: 'Дом 210 м² · консольная терраса и тёплый контур',
  },
  {
    index: '02',
    label: 'Сочетание фасадных фактур',
    title: 'Штукатурка, сланец и термоясень без ухода',
    description:
      'Комбинируем самоочищающуюся силиконовую штукатурку, крупноформатный керамогранит и стабилизированную древесину на скрытой подсистеме. Фасад спокойно переносит циклы заморозки и не выгорает.',
    specLine: 'Вентзазор и скрытый крепёж · Служба 25–40 лет · Проверка тепловизором',
    image: '/src/assets/images/material_facade_stone_1797960512922.jpg',
    imageAlt: 'Узел фасада из силиконовой штукатурки, графитового сланца и планкена',
    imageCaption: 'Силиконовая штукатурка · сланец · термоясень планкен',
  },
  {
    index: '03',
    label: 'Прозрачный бюджет по этапам',
    title: 'Стоимость за м² понятна ещё до договора',
    description:
      'Разделяем смету на понятные этапы: коробка, тёплый контур с окнами, фасад и чистовая отделка. Ниже вы можете примерить облицовку на 3D-макете дома и сразу получить вилку бюджета.',
    specLine: 'Коробка от 42 000 ₽/м² · Фасад от 4 450 ₽/м² · Фиксация в договоре',
    image: COMPANY_INFO.heroImageRenovation,
    imageAlt: 'Светлая гостиная с панорамным остеклением и декоративной отделкой',
    imageCaption: 'Единое решение от фасада до чистовых стен внутри дома',
  },
  {
    index: '04',
    label: 'Одна команда до переезда',
    title: 'Фасад и интерьер подбираются в одном салоне',
    description:
      'Не нужно отдельно искать фасадчиков и декораторов. Приезжайте в «Радуга Декор» на ул. Калинина, 60 — подберём тона улицы и гостиной так, чтобы через панорамное окно пространство выглядело цельно.',
    specLine: 'Поставка и монтаж · Казань, Салмачи, Матюшино, Ковали',
    image: COMPANY_INFO.showroomImage,
    imageAlt: 'Планшеты фасадных и интерьерных покрытий на столе в шоуруме',
    imageCaption: 'Комплектация объекта из одной цветовой системы',
  },
];

export const IntroScrollytelling: React.FC<IntroScrollytellingProps> = ({
  mode,
  onModeChange,
}) => {
  const steps = mode === 'renovation' ? RENOVATION_STEPS : CONSTRUCTION_STEPS;
  const [activeIndex, setActiveIndex] = useState(0);
  const [heroParallax, setHeroParallax] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setActiveIndex(0);
  }, [mode]);

  // Subtle GPU-only parallax on the opening architectural cover
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const h = heroRef.current?.offsetHeight ?? 760;
        if (y <= h * 1.2) {
          setHeroParallax(Math.min(72, y * 0.12));
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Track which explanation chapter is currently in view
  useEffect(() => {
    const nodes = stepRefs.current.filter(Boolean) as HTMLDivElement[];
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx = -1;
        let bestRatio = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= bestRatio) {
            const idx = Number(entry.target.getAttribute('data-step-idx'));
            if (!Number.isNaN(idx)) {
              bestRatio = entry.intersectionRatio;
              bestIdx = idx;
            }
          }
        });
        if (bestIdx >= 0) {
          setActiveIndex(bestIdx);
        }
      },
      {
        rootMargin: '-22% 0px -30% 0px',
        threshold: [0.15, 0.4, 0.65],
      }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [mode]);

  const isConstruction = mode === 'construction';
  const coverImage = isConstruction
    ? COMPANY_INFO.heroImageConstruction
    : COMPANY_INFO.heroImageRenovation;

  const whatsAppUrl = buildWhatsAppUrl(
    isConstruction
      ? 'Здравствуйте! Интересует строительство дома и фасадная отделка в «Радуга Декор».'
      : 'Здравствуйте! Хочу подобрать декоративную штукатурку и уточнить стоимость работ в «Радуга Декор».'
  );

  const activeStep = steps[activeIndex] ?? steps[0];

  return (
    <>
      {/* FULL-BLEED OPENING ARCHITECTURAL COVER WITH LOGO OVERLAY */}
      <section
        ref={heroRef}
        className="relative flex min-h-[82vh] w-full flex-col justify-between overflow-hidden bg-[#14171B] text-white sm:min-h-[86vh]"
      >
        <img
          src={coverImage}
          alt={
            isConstruction
              ? 'Современный загородный дом с фасадом от Радуга Декор'
              : 'Минималистичная гостиная с декоративным травертином от Радуга Декор'
          }
          className="absolute inset-0 h-full w-full scale-[1.06] object-cover object-center will-change-transform"
          style={{ transform: `translate3d(0, ${heroParallax}px, 0) scale(1.06)` }}
          referrerPolicy="no-referrer"
        />

        {/* Measured multi-stop scrim guaranteeing crisp WCAG contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/58 via-black/32 to-black/76"
        />

        {/* Top row inside cover: Brand Logo lockup on room visual + dual mode switcher */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
          <div className="rounded-2xl border border-white/20 bg-black/28 px-4 py-2.5 backdrop-blur-md">
            <BrandLogo variant="light" size="md" showSubtitle />
          </div>

          <div
            role="tablist"
            aria-label="Направление работы"
            className="inline-flex rounded-2xl border border-white/18 bg-black/32 p-1 backdrop-blur-md"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'renovation'}
              onClick={() => onModeChange('renovation')}
              className={`min-h-[40px] whitespace-nowrap rounded-xl px-4 text-xs font-semibold transition-all duration-150 ${
                mode === 'renovation'
                  ? 'bg-white text-[#17191C] shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              Ремонт и декор
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'construction'}
              onClick={() => onModeChange('construction')}
              className={`min-h-[40px] whitespace-nowrap rounded-xl px-4 text-xs font-semibold transition-all duration-150 ${
                mode === 'construction'
                  ? 'bg-white text-[#17191C] shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              Строительство домов
            </button>
          </div>
        </div>

        {/* Bottom editorial headline & direct CTAs */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 pt-24 sm:px-6 sm:pb-14 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-xs font-medium text-white/80">
                San Marco · Декоративные покрытия · Фасадные системы · Казань
              </p>
              <h1
                className="mt-3 font-display font-bold tracking-tight text-white"
                style={{ fontSize: 'clamp(2.2rem, 4.8vw, 4.1rem)', lineHeight: 1.04 }}
              >
                {isConstruction
                  ? 'Дома и фасады, в которых продумана каждая деталь'
                  : 'Стены с живой фактурой под ваш интерьер и свет'}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/84 sm:text-lg">
                {isConstruction
                  ? 'От проекта и коробки до фасада и чистовой отделки. Листайте ниже — покажем все узлы, материалы и реальные цены за м².'
                  : 'Травертин, венецианская штукатурка, микроцемент и мокрый шёлк. Прокрутите страницу, чтобы увидеть фактуры вблизи, и примерьте их в 3D.'}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl bg-[#1B7A4B] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#16653e]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp · {COMPANY_INFO.phonePrimary}</span>
                </a>
                <a
                  href="#studio-3d"
                  className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/28 bg-white/14 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/22"
                >
                  <span>Открыть 3D-макет</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="flex flex-col items-start gap-3 lg:col-span-4 lg:items-end">
              <a
                href={COMPANY_INFO.twoGisUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/20 bg-black/28 px-4 text-xs font-medium text-white/90 backdrop-blur-md transition-colors hover:bg-black/42"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>{COMPANY_INFO.address} · 2ГИС</span>
                <ExternalLink className="h-3 w-3 opacity-70" />
              </a>

              <a
                href="#details-scroll"
                className="inline-flex items-center gap-2 text-xs font-medium text-white/82 transition-colors hover:text-white"
              >
                <ArrowDown className="h-3.5 w-3.5" />
                <span>Листайте ниже — разбор всех деталей</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH 4-COLUMN FIGURES STRIP */}
      <div className="border-b border-black/8 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-black/7 lg:grid-cols-4 lg:divide-y-0">
          {(isConstruction
            ? [
                { value: 'от 42 000 ₽', label: 'коробка дома за м²' },
                { value: 'от 4 450 ₽', label: 'фасад под ключ за м²' },
                { value: '5–8 мес.', label: 'средний срок постройки' },
                { value: 'Казань и пригород', label: 'договор и технадзор' },
              ]
            : [
                { value: 'от 790 ₽', label: 'материалы за м²' },
                { value: 'от 2 350 ₽', label: 'декор с работой за м²' },
                { value: '3–7 дней', label: 'нанесение на объект' },
                { value: 'Калинина, 60', label: 'живые выкрасы San Marco' },
              ]
          ).map((stat) => (
            <div key={stat.label} className="px-5 py-5 sm:px-8">
              <p className="font-mono text-lg font-medium text-[#17191C] tabular-nums sm:text-xl">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-[#5A5F66]">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* SCROLL-DRIVEN DETAIL EXPLANATION SECTION */}
      <section
        id="details-scroll"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#5A5F66]">Разбор деталей</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17191C] sm:text-4xl">
              {isConstruction
                ? 'Из чего складывается надёжный дом и фасад'
                : 'Как мы работаем с фактурой, светом и узлами'}
            </h2>
          </div>
          <p className="font-mono text-xs text-[#5A5F66] tabular-nums">
            Этап 0{activeIndex + 1} / 0{steps.length}
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left: Scrolling explanation chapters */}
          <div className="space-y-6 lg:col-span-5 lg:space-y-10">
            {steps.map((step, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={step.index}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  data-step-idx={idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`cursor-pointer rounded-3xl border p-6 transition-all duration-200 sm:p-7 lg:min-h-[260px] lg:flex lg:flex-col lg:justify-center ${
                    isActive
                      ? 'border-[#17191C]/18 bg-white shadow-lg shadow-black/[0.04]'
                      : 'border-black/7 bg-white/55 hover:bg-white/85'
                  }`}
                >
                  {/* Mobile inline image so phones never suffer from sticky scroll */}
                  <div className="mb-5 overflow-hidden rounded-2xl bg-[#dfddd8] lg:hidden">
                    <div className="relative aspect-[16/10] w-full">
                      <img
                        src={step.image}
                        alt={step.imageAlt}
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                      />
                    </div>
                  </div>

                  <p className="font-mono text-xs font-medium text-[#5A5F66] tabular-nums">
                    {step.index}. {step.label}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-[#17191C] sm:text-2xl">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#4F545B] sm:text-[15px]">
                    {step.description}
                  </p>
                  <p className="mt-5 border-t border-black/7 pt-3.5 text-xs text-[#5A5F66]">
                    {step.specLine}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right: Sticky architectural visual frame on desktop */}
          <div className="hidden lg:sticky lg:top-24 lg:col-span-7 lg:block">
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[2rem] border border-black/10 bg-[#181b1f] shadow-2xl shadow-black/10">
              {steps.map((step, idx) => (
                <img
                  key={step.index}
                  src={step.image}
                  alt={step.imageAlt}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-out will-change-transform ${
                    idx === activeIndex ? 'scale-100 opacity-100' : 'scale-[1.03] opacity-0'
                  }`}
                  referrerPolicy="no-referrer"
                />
              ))}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/72 via-black/10 to-black/18"
              />

              {/* Subtle brand logo watermark inside top-left of room showcase */}
              <div className="pointer-events-none absolute left-6 top-6 rounded-xl border border-white/18 bg-black/28 px-3 py-1.5 backdrop-blur-md">
                <BrandLogo variant="light" size="sm" />
              </div>

              {/* Active detail caption & progress track */}
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs text-white/75 tabular-nums">
                      {activeStep.index} · {activeStep.label}
                    </p>
                    <p className="mt-1 text-base font-semibold leading-snug text-white">
                      {activeStep.imageCaption}
                    </p>
                  </div>
                  <a
                    href="#studio-3d"
                    className="shrink-0 whitespace-nowrap rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25"
                  >
                    В 3D-макет
                  </a>
                </div>

                {/* Step progress bar */}
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {steps.map((s, idx) => (
                    <button
                      key={s.index}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Перейти к шагу ${s.index}: ${s.label}`}
                      className="h-1.5 overflow-hidden rounded-full bg-white/25"
                    >
                      <span
                        className={`block h-full rounded-full bg-white transition-transform duration-300 origin-left ${
                          idx <= activeIndex ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
