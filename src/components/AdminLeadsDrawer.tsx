import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { LogOut, RefreshCw, X } from 'lucide-react';
import { formatRub, SCOPE_LABELS } from '../data/catalog';
import {
  auth,
  fetchLeadsForAdmin,
  isVerifiedAdmin,
  signInWithGoogle,
  signOutManager,
  updateLeadStatus,
  type LeadRecord,
  type LeadStatus,
} from '../lib/firebase';

interface AdminLeadsDrawerProps {
  open: boolean;
  onClose: () => void;
}

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  completed: 'Завершена',
};

export const AdminLeadsDrawer: React.FC<AdminLeadsDrawerProps> = ({ open, onClose }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [filter, setFilter] = useState<'all' | LeadStatus>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadLeads = async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await fetchLeadsForAdmin();
      setLeads(items);
    } catch (err) {
      setError(
        err instanceof Error && err.message.includes('permission')
          ? 'У этого Google-аккаунта нет прав доступа к заявкам.'
          : 'Не удалось загрузить заявки. Попробуйте обновить.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && authReady && user && isVerifiedAdmin(user)) {
      void loadLeads();
    }
  }, [open, authReady, user]);

  if (!open) return null;

  const isAdmin = isVerifiedAdmin(user);
  const filteredLeads = filter === 'all' ? leads : leads.filter((l) => l.status === filter);

  const handleStatusChange = async (leadId: string, nextStatus: LeadStatus) => {
    setUpdatingId(leadId);
    try {
      await updateLeadStatus(leadId, nextStatus);
      setLeads((prev) =>
        prev.map((item) => (item.id === leadId ? { ...item, status: nextStatus } : item))
      );
    } catch {
      setError('Не удалось обновить статус заявки.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label="Кабинет менеджера"
    >
      <div className="flex h-full w-full max-w-xl flex-col bg-[#F4F3EF] shadow-2xl">
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#17191C]">Кабинет менеджера</h2>
            <p className="text-xs text-[#5A5F66]">Заявки с расчётами из базы Firestore</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть кабинет менеджера"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#17191C] transition-colors hover:bg-black/6"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {!authReady ? (
            <p className="text-sm text-[#5A5F66]">Проверяем авторизацию…</p>
          ) : !user ? (
            <div className="glass-surface rounded-2xl p-6">
              <h3 className="font-display text-base font-bold text-[#17191C]">
                Вход для владельца салона
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5A5F66]">
                Телефоны клиентов защищены правилами безопасности. Войдите через Google-аккаунт
                владельца, чтобы просматривать и отмечать заявки.
              </p>
              <button
                type="button"
                onClick={async () => {
                  setError(null);
                  try {
                    await signInWithGoogle();
                  } catch {
                    setError('Вход отменён или заблокирован браузером.');
                  }
                }}
                className="mt-5 min-h-[44px] rounded-xl bg-[#17191C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black"
              >
                Войти через Google
              </button>
              {error && <p className="mt-3 text-xs text-[#912018]">{error}</p>}
            </div>
          ) : !isAdmin ? (
            <div className="glass-surface rounded-2xl p-6">
              <p className="text-sm font-medium text-[#17191C]">
                Аккаунт {user.email} не входит в список менеджеров.
              </p>
              <p className="mt-2 text-xs text-[#5A5F66]">
                Для просмотра заявок войдите под учётной записью владельца.
              </p>
              <button
                type="button"
                onClick={() => void signOutManager()}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-black/8 px-4 text-xs font-semibold text-[#17191C] hover:bg-black/14"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Выйти</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 rounded-xl bg-black/5 p-1">
                  {(['all', 'new', 'in_progress', 'completed'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilter(tab)}
                      className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        filter === tab
                          ? 'bg-white text-[#17191C] shadow-xs'
                          : 'text-[#5A5F66] hover:text-[#17191C]'
                      }`}
                    >
                      {tab === 'all' ? 'Все' : STATUS_LABELS[tab]}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadLeads()}
                    disabled={loading}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-black/6 px-3 text-xs font-medium text-[#17191C] hover:bg-black/12"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span>Обновить</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void signOutManager()}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-black/6 text-[#17191C] hover:bg-black/12"
                    aria-label="Выйти из кабинета"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-xl bg-[#B42318]/8 px-3.5 py-2.5 text-xs text-[#912018]">
                  {error}
                </p>
              )}

              {loading && leads.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#5A5F66]">Загружаем заявки…</p>
              ) : filteredLeads.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#5A5F66]">
                  В этом разделе пока нет заявок.
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredLeads.map((lead) => (
                    <div key={lead.id} className="rounded-2xl border border-black/8 bg-white p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#17191C]">{lead.customerName}</p>
                          <a
                            href={`tel:${lead.phone.replace(/[^\d+]/g, '')}`}
                            className="font-mono text-xs text-[#1B7A4B] hover:underline"
                          >
                            {lead.phone}
                          </a>
                        </div>
                        <span className="text-xs text-[#5A5F66]">
                          {lead.mode === 'construction' ? 'Строительство' : 'Ремонт'} ·{' '}
                          {lead.areaSqm} м²
                        </span>
                      </div>

                      <div className="mt-3 space-y-1 text-xs text-[#454A52]">
                        <p>
                          {lead.materialName} · {SCOPE_LABELS[lead.serviceScope]}
                        </p>
                        <p className="font-mono text-[#17191C] tabular-nums">
                          {formatRub(lead.estimatedMin)} – {formatRub(lead.estimatedMax)}
                        </p>
                        {lead.comment && <p className="pt-1 text-[#5A5F66]">{lead.comment}</p>}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-black/6 pt-3">
                        {(['new', 'in_progress', 'completed'] as LeadStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={updatingId === lead.id || lead.status === st}
                            onClick={() => void handleStatusChange(lead.id, st)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                              lead.status === st
                                ? 'bg-[#17191C] text-white'
                                : 'bg-black/5 text-[#5A5F66] hover:bg-black/10'
                            }`}
                          >
                            {STATUS_LABELS[st]}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
