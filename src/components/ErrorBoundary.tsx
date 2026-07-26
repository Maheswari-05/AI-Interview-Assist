import React, { Component, ReactNode, ErrorInfo } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorCount: number;
}

/**
 * Error Boundary Component
 * Catches React errors and displays a user-friendly error page
 * Logs errors for debugging and provides recovery options
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error details for debugging
    console.error('Error caught by boundary:', error, errorInfo);

    // Update state with error details
    this.setState((prevState) => ({
      error,
      errorInfo,
      errorCount: prevState.errorCount + 1,
    }));

    // Send error to logging service (optional)
    this.logErrorToService(error, errorInfo);
  }

  private logErrorToService = (error: Error, errorInfo: ErrorInfo) => {
    try {
      // Send to backend error logging service
      fetch('/api/errors/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: error.toString(),
          stack: error.stack,
          componentStack: errorInfo.componentStack,
          timestamp: new Date().toISOString(),
          url: window.location.href,
          userAgent: navigator.userAgent,
        }),
      }).catch((err) => console.warn('Failed to log error:', err));
    } catch (err) {
      console.warn('Error logging failed:', err);
    }
  };

  private handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
    // Optionally reload the page
    window.location.href = '/';
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7EFE4] flex items-center justify-center px-4">
          <div className="max-w-2xl w-full space-y-6">
            {/* Error Card */}
            <div className="bg-white rounded-2xl shadow-warm-lg p-8 border border-[#DC2626]/20 space-y-6">
              {/* Icon */}
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-xl bg-[#DC2626]/10 flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-[#DC2626]" />
                </div>
              </div>

              {/* Title */}
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold text-[#1C1917] font-heading">
                  Oops, something went wrong
                </h1>
                <p className="text-[#57534E] text-sm">
                  We encountered an unexpected error. Here's what happened:
                </p>
              </div>

              {/* Error Details */}
              <div className="bg-[#F7EFE4] rounded-xl p-4 border border-[rgba(181,155,122,0.18)] font-mono text-xs space-y-2">
                <div className="text-[#DC2626] font-semibold">
                  {this.state.error?.name || 'Error'}
                </div>
                <div className="text-[#57534E] break-words">
                  {this.state.error?.message || 'An unknown error occurred'}
                </div>
                {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
                  <details className="mt-4 pt-4 border-t border-[rgba(181,155,122,0.18)]">
                    <summary className="cursor-pointer text-[#B6844F] hover:text-[#B6844F]/80">
                      Developer Details (Click to expand)
                    </summary>
                    <div className="mt-3 text-[#57534E] whitespace-pre-wrap text-[10px] max-h-48 overflow-auto">
                      {this.state.errorInfo.componentStack}
                    </div>
                  </details>
                )}
              </div>

              {/* Error Count */}
              {this.state.errorCount > 3 && (
                <div className="bg-[#DC2626]/5 rounded-xl p-4 border border-[#DC2626]/20">
                  <p className="text-sm text-[#DC2626] font-semibold">
                    ⚠️ Multiple errors detected ({this.state.errorCount}). Try reloading the page.
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  onClick={this.handleReload}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl gradient-primary text-white font-semibold shadow-warm hover:shadow-warm-lg transition-all"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Reload Page</span>
                </button>
                <button
                  onClick={this.handleReset}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl glass-card border border-[rgba(181,155,122,0.18)] text-[#57534E] font-semibold hover:bg-white transition-all"
                >
                  <Home className="w-4 h-4" />
                  <span>Go Home</span>
                </button>
              </div>

              {/* Help Text */}
              <div className="text-center text-xs text-[#A8A29E] pt-4 border-t border-[rgba(181,155,122,0.18)]">
                <p>
                  If this error persists, please check your browser console for more details or{' '}
                  <a
                    href="mailto:support@vivai.ai"
                    className="text-[#B6844F] hover:underline"
                  >
                    contact support
                  </a>
                  .
                </p>
              </div>
            </div>

            {/* Recovery Suggestions */}
            <div className="bg-white rounded-xl p-5 border border-[rgba(181,155,122,0.18)] space-y-3">
              <h3 className="font-semibold text-[#1C1917] text-sm font-heading">What you can try:</h3>
              <ul className="text-sm text-[#57534E] space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-[#B6844F] mt-1">•</span>
                  <span>Reload the page using the button above</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#B6844F] mt-1">•</span>
                  <span>Clear your browser cache and cookies</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#B6844F] mt-1">•</span>
                  <span>Try again in a few moments</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#B6844F] mt-1">•</span>
                  <span>Return to the home page and restart</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
