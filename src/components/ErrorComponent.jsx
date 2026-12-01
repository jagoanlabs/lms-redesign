import React from 'react'

// Simple Error Component
const ErrorComponent = ({ message = 'An error occurred' }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Oops! Something went wrong
        </h1>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="space-y-4">
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-pink-600 text-white px-6 py-3 rounded-lg hover:bg-pink-700"
          >
            Refresh Page
          </button>
          <button
            onClick={() => window.history.back()}
            className="w-full bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  )
}

// Error Boundary
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch() {
    // Error caught by boundary
  }

  render() {
    if (this.state.hasError) {
      return <ErrorComponent message="Something went wrong in the application" />
    }
    return this.props.children
  }
}

export { ErrorBoundary }
export default ErrorComponent