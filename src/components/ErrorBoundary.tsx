import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'Erro inesperado' };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#2E1E16] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E6DFD3] rounded-2xl p-8 text-center shadow-sm">
            <p className="text-xs tracking-[0.25em] uppercase text-[#8B6E4E] mb-2">G &amp; A</p>
            <h2 className="font-serif text-2xl font-semibold mb-3">Algo deu errado ao carregar</h2>
            <p className="text-sm text-[#5B4636] mb-6 leading-relaxed">
              Ocorreu uma instabilidade temporária ao sincronizar os dados do convite.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center rounded-full bg-[#2E1E16] text-[#FAF7F2] px-6 py-2.5 text-sm font-medium hover:bg-[#463126] transition-colors cursor-pointer"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
