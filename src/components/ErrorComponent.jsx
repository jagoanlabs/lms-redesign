import React from 'react'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'

const ErrorComponent = ({ message = 'Terjadi kesalahan pada aplikasi' }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7FAF7] px-4">
      <Card className="max-w-md w-full border-[#DDEADD]">
        <CardContent className="p-8 text-center space-y-5">
          <h1 className="text-2xl font-bold text-[#1A1F1A]">
            Oops! Terjadi Kesalahan
          </h1>
          <p className="text-sm text-[#4A5A4A]">{message}</p>
          <div className="space-y-3 pt-2">
            <Button
              variant="primary"
              className="w-full"
              onClick={() => window.location.reload()}
            >
              Muat Ulang Halaman
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => window.history.back()}
            >
              Kembali
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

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
      return <ErrorComponent message="Terjadi kesalahan pada aplikasi." />
    }
    return this.props.children
  }
}

export { ErrorBoundary }
export default ErrorComponent
