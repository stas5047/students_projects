import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white px-4">
          <div className="text-center max-w-sm">
            <p className="text-4xl mb-4" role="img" aria-label="помилка">
              ⚠️
            </p>
            <h1 className="text-xl font-semibold text-[#111827] mb-2">
              Щось пішло не так
            </h1>
            <p className="text-sm text-[#4B5563] mb-6">
              Сталася непередбачена помилка. Спробуйте перезавантажити сторінку.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2 text-sm font-medium bg-[#111827] text-white rounded-md hover:bg-[#1F2937] transition-colors"
            >
              Перезавантажити
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
