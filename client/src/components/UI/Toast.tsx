import React from 'react'
import { Toast, ToastProvider, ToastViewport } from '@radix-ui/react-toast'
import { CheckCircle, XCircle, AlertTriangle, X } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface ToastMessage {
  id: string
  type: 'success' | 'error' | 'warning'
  title: string
  description?: string
}

interface ToastProps {
  toasts: ToastMessage[]
  onRemove: (id: string) => void
}

const ToastContainer: React.FC<ToastProps> = ({ toasts, onRemove }) => {
  const icons = {
    success: <CheckCircle className="w-5 h-5" />,
    error: <XCircle className="w-5 h-5" />,
    warning: <AlertTriangle className="w-5 h-5" />,
  }

  const colors = {
    success: 'bg-success text-white',
    error: 'bg-error text-white',
    warning: 'bg-warning text-white',
  }

  return (
    <ToastProvider>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          className={cn(
            'group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-lg p-4 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full',
            colors[toast.type]
          )}
          duration={4000}
          onOpenChange={() => onRemove(toast.id)}
        >
          <div className="flex items-center space-x-3">
            {icons[toast.type]}
            <div>
              <p className="font-semibold">{toast.title}</p>
              {toast.description && (
                <p className="text-sm opacity-90">{toast.description}</p>
              )}
            </div>
          </div>
          <button
            onClick={() => onRemove(toast.id)}
            className="absolute right-2 top-2 rounded-md p-1 text-white/70 opacity-0 transition-opacity hover:text-white focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </Toast>
      ))}
      <ToastViewport className="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:flex-col" />
    </ToastProvider>
  )
}

export default ToastContainer
