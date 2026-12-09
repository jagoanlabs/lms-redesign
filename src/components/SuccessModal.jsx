import React from 'react'
import { Button } from './ui/button'
import { Card, CardContent } from './ui/card'

const SuccessModal = ({ isOpen, onClose, message, title = 'Berhasil!' }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center z-50 p-4">
      <Card className="max-w-sm w-full border-[#DDEADD] text-center">
        <CardContent className="p-6 sm:p-8 space-y-5">
          <div className="flex justify-center">
            <div className="bg-[#F0F7E0] border border-[#DDEADD] rounded-full p-4">
              <svg
                className="w-10 h-10 text-[#587B18]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.2"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-[#1A1F1A]">{title}</h3>
            <p className="text-[#4A5A4A] text-sm leading-relaxed">{message}</p>
          </div>

          <Button variant="primary" className="w-full" onClick={onClose}>
            OK
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default SuccessModal
