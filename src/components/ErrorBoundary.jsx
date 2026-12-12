import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error, info) {
    console.error("Workspace crashed:", error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: "" });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        className="mx-auto mt-16 max-w-md rounded-xl bg-white p-6 text-center shadow-lg dark:bg-slate-800"
      >
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
          The planner hit an unexpected error. Your trip is still saved on this
          device.
        </p>
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
          {this.state.message}
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={this.handleReset}
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Reload page
          </button>
        </div>
      </div>
    );
  }
}
