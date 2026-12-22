import React, { useMemo, useState } from 'react';
import { ArrowRight, MapPin, MessageCircle } from 'lucide-react';
import {
  buildWhatsAppUrl,
  COMPANY_INFO,
  formatRub,
  MATERIALS,
  PRICING_ROWS,
  PROJECTS,
  type AppMode,
  type MaterialItem,
} from './data/catalog';
import { Header } from './components/Header';
import { IntroScrollytelling } from './components/IntroScrollytelling';
import { Scene3D } from './components/Scene3D';
import { CalculatorForm } from './components/CalculatorForm';
import { AdminLeadsDrawer } from './components/AdminLeadsDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { BrandLogo } from './components/BrandLogo';

function AppContent() {
  const [mode, setMode] = useState<AppMode>('renovation');
  const [selectedByMode, setSelectedByMode] = useState<Record<AppMode, string>>({
    renovation: 'travertine-mineral',
    construction: 'silicone-facade',
  });
  const [adminOpen, setAdminOpen] = useState(false);

  const visibleMaterials = useMemo(() => MATERIALS.filter((m) => m.mode === mode), [mode]);
  const visiblePricing = useMemo(() => PRICING_ROWS.filter((p) => p.mode === mode), [mode]);
  const visibleProjects = useMemo(() => PROJECTS.filter((p) => p.mode === mode), [mode]);

  const selectedMaterial = useMemo(() => {
    const found = visibleMaterials.find((m) => m.id === selectedByMode[mode]);
    return found ?? visibleMaterials[0];
  }, [visibleMaterials, selectedByMode, mode]);

  const handleSelectMaterial = (item: MaterialItem) => {
    setSelectedByMode((prev) => ({ ...prev, [item.mode]: item.id }));
  };

  const quickWhatsAppUrl = buildWhatsAppUrl(
    mode === 'renovation'
      ? 'Здравствуйте! Хочу подобрать декоративные материалы и узнать стоимость отделки в «Радуга Декор».'
      : 'Здравствуйте! Интересует строительство дома и фасадная отделка в Казани. Подскажите по срокам и смете.'
  );

  const isConstruction = mode === 'construction';

  return (
    <div id="top" className="min-h-screen bg-[#F4F3EF] text-[#17191C]">
      <Header />

      <main>
        {/* 1. FULL-BLEED OPENING COVER WITH LOGO + SCROLL-DRIVEN DETAIL BREAKDOWN */}
        <IntroScrollytelling mode={mode} onModeChange={setMode} />

        {/* 2. INTERACTIVE 3D STUDIO BAND (dramatic dark architectural pacing contrast) */}
        <section id="studio-3d" className="bg-[#121519] py-16 text-white sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-white/60">
                  Интерактивная 3D-примерка
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {isConstruction
                    ? 'Примерьте фасадные решения на макете дома'
                    : 'Оцените фактуру стены при дневном и вечернем свете'}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">
                  Вращайте макет пальцем или мышью, переключайте ракурсы и освещение в нижней
                  панели. Выбранное покрытие сразу подставляется в калькулятор ниже.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  role="tablist"
                  aria-label="Режим 3D-сцены"
                  className="inline-flex rounded-2xl border border-white/14 bg-white/[0.06] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'renovation'}
                    onClick={() => setMode('renovation')}
                    className={`min-h-[40px] whitespace-nowrap rounded-xl px-4 text-xs font-semibold transition-colors ${
                      mode === 'renovation'
                        ? 'bg-white text-[#17191C]'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    Интерьер
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'construction'}
                    onClick={() => setMode('construction')}
                    className={`min-h-[40px] whitespace-nowrap rounded-xl px-4 text-xs font-semibold transition-colors ${
                      mode === 'construction'
                        ? 'bg-white text-[#17191C]'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    Дом и фасад
                  </button>
                </div>

                <a
                  href="#calculator"
                  className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl bg-white px-5 text-xs font-semibold text-[#17191C] transition-colors hover:bg-white/90"
                >
                  <span>Рассчитать {selectedMaterial.name.split(' ')[0].toLowerCase()}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
              <div className="lg:col-span-8">
                <Scene3D
                  mode={mode}
                  materials={visibleMaterials}
                  selectedMaterial={selectedMaterial}
                  onSelectMaterial={handleSelectMaterial}
                />
              </div>

              {/* Clean architectural material spec card adjacent to 3D viewport */}
              <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-7 lg:col-span-4">
                <div>
                  <p className="text-xs text-white/55">Выбрано на макете</p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-white">
                    {selectedMaterial.name}
                  </h3>
                  <p className="mt-1 text-sm text-white/70">{selectedMaterial.subtitle}</p>

                  <p className="mt-5 text-sm leading-relaxed text-white/75">
                    {selectedMaterial.description}
                  </p>

                  <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm">
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-white/55">Только материал</span>
                      <span className="font-mono font-medium text-white tabular-nums">
                        {formatRub(selectedMaterial.priceMaterialPerSqm)}/м²
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-white/55">Под ключ с работой</span>
                      <span className="font-mono font-medium text-white tabular-nums">
                        {formatRub(selectedMaterial.priceTurnkeyPerSqm)}/м²
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-white/55">Срок нанесения</span>
                      <span className="font-medium text-white/90">{selectedMaterial.leadTime}</span>
                    </div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="text-white/55">Применение</span>
                      <span className="text-right text-white/90">{selectedMaterial.zones}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 space-y-2.5">
                  <a
                    href="#calculator"
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-white px-5 text-xs font-semibold text-[#17191C] transition-colors hover:bg-white/90"
                  >
                    <span>Посчитать по моей площади</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={quickWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/18 bg-white/[0.06] px-5 text-xs font-semibold text-white transition-colors hover:bg-white/[0.12]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Запросить фото выкрасов</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. DECORATIVE MATERIALS & FACADE FINISHES */}
        <section id="materials" className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#5A5F66]">
                  {isConstruction ? 'Фасадные системы' : 'Каталог покрытий'}
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17191C] sm:text-4xl">
                  {isConstruction
                    ? 'Материалы фасада с проверкой на климат'
                    : 'Фактуры для стен, потолка и влажных зон'}
                </h2>
              </div>
              <p className="text-xs text-[#5A5F66]">
                Нажмите на карточку, чтобы применить покрытие в 3D-макете
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleMaterials.map((item) => {
                const active = item.id === selectedMaterial.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      handleSelectMaterial(item);
                      document.getElementById('studio-3d')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`group flex flex-col overflow-hidden rounded-3xl border text-left transition-all duration-200 ${
                      active
                        ? isConstruction
                          ? 'border-[#1F2E3B] bg-white shadow-lg shadow-black/5'
                          : 'border-[#866343] bg-white shadow-lg shadow-black/5'
                        : 'border-black/8 bg-white/80 hover:border-black/20 hover:bg-white'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#dfddd8]">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                        />
                      ) : (
                        <div
                          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                          style={{ background: item.swatchGradient }}
                        />
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/42 via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-4 font-mono text-xs font-medium text-white tabular-nums">
                        {formatRub(item.priceMaterialPerSqm)}/м²
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <p className="text-xs text-[#5A5F66]">
                          {item.zones} · {item.durability}
                        </p>
                        <h3 className="mt-1.5 font-display text-lg font-bold text-[#17191C]">
                          {item.name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#5A5F66]">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-black/6 pt-3.5 text-xs">
                        <span className="font-mono text-[#17191C] tabular-nums">
                          Под ключ: {formatRub(item.priceTurnkeyPerSqm)}/м²
                        </span>
                        <span className="font-semibold text-[#17191C] underline-offset-4 group-hover:underline">
                          {active ? 'На макете' : 'Открыть в 3D'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. TRANSPARENT PRICING TABLE */}
        <section id="pricing" className="border-y border-black/7 bg-white/65 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#5A5F66]">Прайс-лист</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17191C] sm:text-4xl">
                Понятные цены без скрытых доплат
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#5A5F66]">
                Итоговую стоимость закрепляем в смете до закупки материалов. Можно заказать только
                покрытия с выкрасами или полную реализацию под ключ.
              </p>
            </div>

            <div className="mt-10 overflow-hidden rounded-3xl border border-black/8 bg-white">
              <div className="divide-y divide-black/7">
                {visiblePricing.map((row, idx) => (
                  <div
                    key={row.id}
                    className="grid gap-3 px-5 py-5 sm:grid-cols-12 sm:items-center sm:gap-6 sm:px-7 sm:py-6"
                  >
                    <div className="sm:col-span-5">
                      <h3 className="font-display text-base font-bold text-[#17191C]">
                        0{idx + 1}. {row.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#5A5F66]">{row.scope}</p>
                    </div>
                    <div className="text-xs text-[#5A5F66] sm:col-span-3">
                      <p>Срок: {row.duration}</p>
                      <p className="mt-0.5">{row.note}</p>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:col-span-4 sm:justify-end">
                      <span className="font-mono text-lg font-medium text-[#17191C] tabular-nums">
                        {row.priceLabel}
                      </span>
                      <a
                        href="#calculator"
                        className="shrink-0 whitespace-nowrap rounded-xl bg-black/[0.06] px-3.5 py-2 text-xs font-semibold text-[#17191C] transition-colors hover:bg-black/[0.11]"
                      >
                        Рассчитать
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. REALIZED PROJECTS */}
        <section id="projects" className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#5A5F66]">Выполненные объекты</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17191C] sm:text-4xl">
                Примеры работ с площадью, сроком и бюджетом
              </h2>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {visibleProjects.map((project) => (
                <article
                  key={project.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-black/8 bg-white"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#dfddd8]">
                    {project.image ? (
                      <img
                        src={project.image}
                        alt={project.title}
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                      />
                    ) : (
                      <div className="h-full w-full" style={{ background: project.accentGradient }} />
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/58 via-black/15 to-transparent" />
                    <p className="absolute bottom-3 left-4 text-xs font-medium text-white">
                      {project.location}
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs text-[#5A5F66]">
                        {project.areaSqm} м² · {project.duration}
                      </p>
                      <h3 className="mt-1.5 font-display text-lg font-bold text-[#17191C]">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#5A5F66]">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-black/6 pt-4">
                      <p className="text-xs text-[#5A5F66]">{project.materialUsed}</p>
                      <p className="mt-1 font-mono text-base font-medium text-[#17191C] tabular-nums">
                        Бюджет: {project.budgetLabel}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. SHOWROOM IN KAZAN */}
        <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
          <div className="glass-surface overflow-hidden rounded-3xl">
            <div className="grid lg:grid-cols-12 lg:items-stretch">
              <div className="relative aspect-[4/3] lg:col-span-6 lg:aspect-auto">
                <img
                  src={COMPANY_INFO.showroomImage}
                  alt="Образцы декоративных покрытий в салоне Радуга Декор в Казани"
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                <div className="absolute bottom-4 left-4 rounded-xl border border-white/20 bg-black/32 px-3 py-1.5 backdrop-blur-md">
                  <BrandLogo variant="light" size="sm" />
                </div>
              </div>
              <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6">
                <p className="text-xs font-medium text-[#5A5F66]">Шоурум в Казани</p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#17191C] sm:text-3xl">
                  Посмотрите выкрасы при разном свете перед заказом
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#4F545B]">
                  На экране оттенок всегда отличается от реального. В салоне на{' '}
                  {COMPANY_INFO.address} ({COMPANY_INFO.district}) можно сравнить живые планшеты
                  штукатурки San Marco, микроцемента, фасадного камня и покрытий VINILAM.
                </p>

                <div className="mt-6 grid gap-3 border-t border-black/8 pt-5 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-[#5A5F66]">График работы</p>
                    <p className="mt-1 font-medium text-[#17191C]">{COMPANY_INFO.hoursWeekdays}</p>
                    <p className="text-[#4F545B]">{COMPANY_INFO.hoursSaturday}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5A5F66]">Телефоны</p>
                    <a
                      href={COMPANY_INFO.phonePrimaryHref}
                      className="mt-1 block font-mono font-medium text-[#17191C] tabular-nums hover:underline"
                    >
                      {COMPANY_INFO.phonePrimary}
                    </a>
                    <a
                      href={COMPANY_INFO.phoneSecondaryHref}
                      className="block font-mono text-xs text-[#5A5F66] tabular-nums hover:underline"
                    >
                      {COMPANY_INFO.phoneSecondary}
                    </a>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={COMPANY_INFO.twoGisUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#17191C] px-5 text-xs font-semibold text-white transition-colors hover:bg-black"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Открыть в 2ГИС</span>
                  </a>
                  <a
                    href={quickWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1B7A4B]/10 px-5 text-xs font-semibold text-[#15603B] transition-colors hover:bg-[#1B7A4B]/16"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Записаться в WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. CALCULATOR & LEAD REQUEST */}
        <CalculatorForm
          mode={mode}
          materials={visibleMaterials}
          selectedMaterial={selectedMaterial}
          onSelectMaterial={handleSelectMaterial}
        />
      </main>

      {/* QUIET FOOTER */}
      <footer className="border-t border-black/8 bg-white/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <BrandLogo variant="dark" size="sm" showSubtitle />

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#5A5F66]">
            <a
              href={COMPANY_INFO.phonePrimaryHref}
              className="font-mono text-[#17191C] hover:underline"
            >
              {COMPANY_INFO.phonePrimary}
            </a>
            <a
              href={COMPANY_INFO.twoGisUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#17191C]"
            >
              Карточка 2ГИС
            </a>
            <a
              href={quickWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#17191C]"
            >
              WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="text-[#5A5F66] underline-offset-4 hover:text-[#17191C] hover:underline"
            >
              Кабинет менеджера
            </button>
          </div>
        </div>
      </footer>

      <AdminLeadsDrawer open={adminOpen} onClose={() => setAdminOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
