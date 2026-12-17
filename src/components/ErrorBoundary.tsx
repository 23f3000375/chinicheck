"use client";

import React from "react";

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border-2 border-[#111111] bg-[#FFB800] p-6 text-center shadow-[4px_4px_0px_#111111] space-y-3">
          <h2 className="text-xl font-extrabold text-[#111111]">
            Whoa—something tripped up that view
          </h2>
          <p className="text-xs font-medium text-[#111111]">
            Tap reload below to reset ChiniCheck cleanly.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 rounded-lg border-2 border-[#111111] bg-white text-xs font-extrabold shadow-[2px_2px_0px_#111111] cursor-pointer"
          >
            Recover View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
