import React, { useState } from 'react'

const UrlTest = ({ url }) => {
  const [testResult, setTestResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const testUrl = async () => {
    if (!url) return
    
    setLoading(true)
    setTestResult(null)
    
    try {
      console.log('🧪 Testing URL accessibility:', url)
      
      // Test dengan fetch
      const response = await fetch(url, { 
        method: 'HEAD',
        mode: 'cors'
      })
      
      console.log('🧪 Fetch response:', response)
      console.log('🧪 Response status:', response.status)
      console.log('🧪 Response headers:', Object.fromEntries(response.headers.entries()))
      
      if (response.ok) {
        setTestResult({
          success: true,
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries())
        })
      } else {
        setTestResult({
          success: false,
          status: response.status,
          statusText: response.statusText,
          error: `HTTP ${response.status}: ${response.statusText}`
        })
      }
    } catch (error) {
      console.error('🧪 Fetch error:', error)
      setTestResult({
        success: false,
        error: error.message,
        type: error.name
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-4 border rounded bg-yellow-50">
      <h3 className="font-bold mb-2 text-yellow-800">URL Accessibility Test</h3>
      <div className="mb-2">
        <strong>URL:</strong>
        <div className="text-sm text-blue-600 break-all">{url || 'No URL'}</div>
      </div>
      
      <button 
        onClick={testUrl}
        disabled={loading || !url}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? 'Testing...' : 'Test URL'}
      </button>
      
      {testResult && (
        <div className="mt-2">
          <strong>Result:</strong>
          <div className={`text-sm ${testResult.success ? 'text-green-600' : 'text-red-600'}`}>
            {testResult.success ? '✅ Success' : '❌ Failed'}
          </div>
          <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-auto">
            {JSON.stringify(testResult, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}

export default UrlTest
