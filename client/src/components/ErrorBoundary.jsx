import { Component } from 'react';

// If a page crashes, show a message instead of a blank screen.
// React still needs a class component for this one job.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="wrap page">
        <div className="empty">
          <h1>This page stopped working</h1>
          <p>Reloading usually fixes it.</p>
          <button type="button" className="button button-primary" onClick={() => window.location.assign('/')}>Go to the home page</button>
        </div>
      </div>
    );
  }
}
