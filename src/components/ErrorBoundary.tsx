import { Component, type ErrorInfo, type ReactNode } from 'react';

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

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-xl px-6 py-16 text-center">
          <div className="rounded-2xl border border-[#A292B8]/25 bg-[#171321] p-8 text-[#F5F2F8]">
            <h2 className="text-[20px] font-semibold">Something went wrong</h2>
            <p className="mt-2 text-[14px] text-[#E6E0EE]/78">
              We hit an unexpected issue while loading this section. Please reload the page to try
              again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#44315F] px-5 py-2 text-[14px] font-medium text-[#F5F2F8] transition-colors hover:bg-[#665080] cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
