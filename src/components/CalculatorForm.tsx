import React, { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, Send } from 'lucide-react';
import {
  buildCalculationMessage,
  buildWhatsAppUrl,
  calculateEstimate,
  COMPANY_INFO,
  formatRub,
  SCOPE_LABELS,
  type AppMode,
  type MaterialItem,
  type ServiceScope,
} from '../data/catalog';
import { createLead, validateLeadInput } from '../lib/firebase';

interface CalculatorFormProps {
  mode: AppMode;
  materials: MaterialItem[];
  selectedMaterial: MaterialItem;
  onSelectMaterial: (material: MaterialItem) => void;
}

export const CalculatorForm: React.FC<CalculatorFormProps> = ({
  mode,
  materials,
  selectedMaterial,
  onSelectMaterial,
}) => {
  const [scope, setScope] = useState<ServiceScope>('turnkey');
  const [areaSqm, setAreaSqm] = useState<number>(mode === 'construction' ? 140 : 48);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Adjust sensible default area when switching mode
  React.useEffect(() => {
    setAreaSqm((prev) => {
      if (mode === 'construction' && prev < 60) return 140;
      if (mode === 'renovation' && prev > 180) return 48;
      return prev;
    });
    setSubmittedLeadId(null);
    setErrorMsg(null);
  }, [mode]);

  const estimate = useMemo(
    () => calculateEstimate(selectedMaterial, areaSqm, scope),
    [selectedMaterial, areaSqm, scope]
  );

  const messageText = useMemo(
    () =>
      buildCalculationMessage({
        mode,
        materialName: selectedMaterial.name,
        areaSqm,
        scope,
        estimatedMin: estimate.min,
        estimatedMax: estimate.max,
        customerName: customerName.trim() || undefined,
        phone: phone.trim() || undefined,
        comment: comment.trim() || undefined,
        leadId: submittedLeadId || undefined,
      }),
    [mode, selectedMaterial.name, areaSqm, scope, estimate, customerName, phone, comment, submittedLeadId]
  );

  const whatsAppUrl = useMemo(() => buildWhatsAppUrl(messageText), [messageText]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const payload = {
      mode,
      materialId: selectedMaterial.id,
      materialName: selectedMaterial.name,
      serviceScope: scope,
      areaSqm,
      estimatedMin: estimate.min,
      estimatedMax: estimate.max,
      customerName,
      phone,
      comment,
    };

    const validationError = validateLeadInput(payload);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const leadId = await createLead(payload);
      setSubmittedLeadId(leadId);
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      if (raw.includes('Quota exceeded')) {
        setErrorMsg('Лимит обращений временно исчерпан. Отправьте расчёт напрямую в WhatsApp.');
      } else if (raw.includes('Укажите') || raw.includes('Введите') || raw.includes('Площадь')) {
        setErrorMsg(raw);
      } else {
        setErrorMsg('Не удалось сохранить заявку в базу. Вы можете сразу отправить расчёт в WhatsApp.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const accentColor = mode === 'construction' ? '#1F2E3B' : '#866343';

  return (
    <section id="calculator" className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-medium text-[#5A5F66]">Расчёт стоимости</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17191C] sm:text-4xl">
            Посчитайте смету и отправьте заявку в WhatsApp
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#5A5F66]">
            Выберите покрытие, площадь и формат работ. Заявка сохранится у менеджера салона в Казани,
            а готовое сообщение сразу откроется для отправки в WhatsApp.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Configuration controls */}
          <div className="glass-surface rounded-3xl p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-7">
              {/* Material picker */}
              <div>
                <label
                  htmlFor="calc-material"
                  className="block text-sm font-semibold text-[#17191C]"
                >
                  Покрытие или фасад
                </label>
                <select
                  id="calc-material"
                  value={selectedMaterial.id}
                  onChange={(e) => {
                    const found = materials.find((m) => m.id === e.target.value);
                    if (found) onSelectMaterial(found);
                  }}
                  className="mt-2.5 h-12 w-full rounded-xl border border-black/12 bg-white px-4 text-sm font-medium text-[#17191C] outline-none transition-colors focus:border-[#17191C]"
                >
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — от {formatRub(m.priceMaterialPerSqm)}/м²
                    </option>
                  ))}
                </select>
              </div>

              {/* Service scope segmented control */}
              <div>
                <span className="block text-sm font-semibold text-[#17191C]">Формат работ</span>
                <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                  {(['material', 'turnkey', 'design_pack'] as ServiceScope[]).map((id) => {
                    const active = scope === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setScope(id)}
                        className={`min-h-[44px] rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                          active
                            ? 'text-white shadow-sm'
                            : 'bg-black/[0.04] text-[#454A52] hover:bg-black/[0.08]'
                        }`}
                        style={active ? { backgroundColor: accentColor } : undefined}
                      >
                        {SCOPE_LABELS[id]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Area slider + numeric input */}
              <div>
                <div className="flex items-center justify-between gap-4">
                  <label htmlFor="calc-area" className="text-sm font-semibold text-[#17191C]">
                    {mode === 'construction' ? 'Площадь фасада или дома' : 'Площадь стен / помещения'}
                  </label>
                  <div className="flex items-center gap-1.5 rounded-xl border border-black/10 bg-white px-3 py-1.5">
                    <input
                      id="calc-area"
                      type="number"
                      min={1}
                      max={5000}
                      value={areaSqm}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val)) {
                          setAreaSqm(Math.max(1, Math.min(5000, Math.round(val))));
                        }
                      }}
                      className="w-16 bg-transparent text-right font-mono text-sm font-medium text-[#17191C] tabular-nums outline-none"
                    />
                    <span className="text-xs text-[#5A5F66]">м²</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={mode === 'construction' ? 20 : 8}
                  max={mode === 'construction' ? 600 : 300}
                  value={Math.min(mode === 'construction' ? 600 : 300, areaSqm)}
                  onChange={(e) => setAreaSqm(Number(e.target.value))}
                  className="studio-range mt-4 w-full"
                  style={{ '--range-accent': accentColor } as React.CSSProperties}
                  aria-label="Выбор площади в квадратных метрах"
                />
                <div className="mt-2 flex justify-between font-mono text-[11px] text-[#5A5F66] tabular-nums">
                  <span>{mode === 'construction' ? '20 м²' : '8 м²'}</span>
                  <span>{mode === 'construction' ? '300 м²' : '150 м²'}</span>
                  <span>{mode === 'construction' ? '600 м²' : '300 м²'}</span>
                </div>
              </div>

              {/* Estimate summary strip */}
              <div className="rounded-2xl bg-black/[0.035] p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs text-[#5A5F66]">Ориентировочный бюджет</p>
                    <p className="mt-1 font-mono text-2xl font-medium tracking-tight text-[#17191C] tabular-nums sm:text-3xl">
                      {formatRub(estimate.min)} – {formatRub(estimate.max)}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-[#5A5F66]">Базовая ставка</p>
                    <p className="mt-0.5 font-mono text-sm font-medium text-[#17191C] tabular-nums">
                      {formatRub(estimate.unitPrice)} / м²
                    </p>
                  </div>
                </div>
                <p className="mt-3 border-t border-black/8 pt-3 text-xs leading-relaxed text-[#5A5F66]">
                  Точная сумма зависит от состояния основания и выбранного оттенка. Замер и расчёт
                  по Казани согласуем в переписке.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Lead capture form & WhatsApp handoff */}
          <div className="glass-surface flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5">
            {submittedLeadId ? (
              <div className="flex h-full flex-col justify-between gap-6">
                <div>
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1B7A4B]/12 text-[#1B7A4B]">
                    <Check className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold text-[#17191C]">
                    Заявка сохранена
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5A5F66]">
                    Номер обращения:{' '}
                    <span className="font-mono font-medium text-[#17191C]">
                      {submittedLeadId.slice(0, 8)}
                    </span>
                    . Отправьте готовый расчёт в WhatsApp, чтобы менеджер сразу прислал фото выкрасов
                    и свободные даты замера.
                  </p>

                  <div className="mt-5 rounded-2xl bg-black/[0.035] p-4 font-mono text-xs leading-relaxed whitespace-pre-line text-[#2D3238]">
                    {messageText}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B7A4B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#16653e]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Открыть WhatsApp с расчётом</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                  </a>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-black/[0.06] px-4 text-xs font-semibold text-[#17191C] transition-colors hover:bg-black/[0.1]"
                    >
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? 'Скопировано' : 'Скопировать'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedLeadId(null);
                        setCustomerName('');
                        setPhone('');
                        setComment('');
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-black/[0.06] px-4 text-xs font-semibold text-[#17191C] transition-colors hover:bg-black/[0.1]"
                    >
                      Новый расчёт
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex h-full flex-col justify-between gap-5" noValidate>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#17191C]">
                      Закрепить расчёт и получить образцы
                    </h3>
                    <p className="mt-1 text-xs text-[#5A5F66]">
                      Отвечаем в рабочее время салона: {COMPANY_INFO.hoursWeekdays}.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="lead-name" className="block text-xs font-medium text-[#17191C]">
                      Ваше имя
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      required
                      maxLength={100}
                      placeholder="Например, Марат"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="mt-1.5 h-12 w-full rounded-xl border border-black/12 bg-white px-4 text-sm text-[#17191C] placeholder:text-[#8E949C] outline-none transition-colors focus:border-[#17191C]"
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-phone" className="block text-xs font-medium text-[#17191C]">
                      Телефон или WhatsApp
                    </label>
                    <input
                      id="lead-phone"
                      type="tel"
                      required
                      maxLength={32}
                      placeholder="+7 (9__) ___-__-__"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1.5 h-12 w-full rounded-xl border border-black/12 bg-white px-4 font-mono text-sm text-[#17191C] placeholder:font-sans placeholder:text-[#8E949C] outline-none transition-colors focus:border-[#17191C]"
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-comment" className="block text-xs font-medium text-[#17191C]">
                      Комментарий или район Казани <span className="text-[#8E949C]">(по желанию)</span>
                    </label>
                    <textarea
                      id="lead-comment"
                      rows={3}
                      maxLength={500}
                      placeholder="Например: ЖК Atlantis, нужна ванная и гостиная, заехать на замер в субботу"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="mt-1.5 w-full resize-none rounded-xl border border-black/12 bg-white px-4 py-3 text-sm text-[#17191C] placeholder:text-[#8E949C] outline-none transition-colors focus:border-[#17191C]"
                    />
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="rounded-xl bg-[#B42318]/8 px-3.5 py-2.5 text-xs font-medium text-[#912018]"
                    >
                      {errorMsg}
                    </p>
                  )}
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-92 disabled:opacity-60"
                    style={{ backgroundColor: accentColor }}
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? 'Сохраняем заявку…' : 'Сохранить расчёт'}</span>
                  </button>

                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#1B7A4B]/28 bg-[#1B7A4B]/8 px-5 py-2.5 text-xs font-semibold text-[#15603B] transition-colors hover:bg-[#1B7A4B]/14"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Написать в WhatsApp сразу</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
