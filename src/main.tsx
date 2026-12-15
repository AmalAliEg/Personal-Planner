import { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(err: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: err instanceof Error ? err.message : 'Unexpected error while loading planner.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
          <div className="bg-white border border-[#E2E8F0] rounded-lg max-w-md w-full p-6 space-y-3">
            <h1 className="text-base font-semibold text-[#111827]">Masar QA — Recovery</h1>
            <p className="text-xs text-[#4B5563]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                window.localStorage.clear();
                window.location.reload();
              }}
              className="px-3.5 py-2 text-xs font-medium rounded-md bg-[#1E3A5F] text-white cursor-pointer"
            >
              Reset Local Data &amp; Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
