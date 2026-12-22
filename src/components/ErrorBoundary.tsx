import React from 'react';

interface State {
  hasError: boolean;
  errorText: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorText: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorText: error?.message || 'Непредвиденная ошибка интерфейса.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F4F3EF] px-6 py-16 text-[#17191C]">
          <div className="glass-surface max-w-md rounded-3xl p-8">
            <h1 className="font-display text-xl font-bold">Произошла ошибка загрузки</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5A5F66]">
              Обновите страницу. Если проблема повторится, напишите нам в WhatsApp: +7 (939) 110-32-73.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-xl bg-[#17191C] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black"
            >
              Обновить страницу
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
