import React from 'react'

export function Button({ children, className = '', variant = 'default', size = 'md', ...props }) {
  const sizes = {
    sm: 'text-sm px-3 py-1.5',
    md: 'text-sm px-4 py-2',
    icon: 'p-2 w-9 h-9 flex items-center justify-center'
  }
  const base = 'rounded-lg border transition-colors'
  const variants = {
    default: 'bg-white text-gray-800 border-gray-200 hover:bg-gray-50',
    outline: 'bg-white text-gray-800 border-gray-200 hover:bg-gray-50',
    ghost: 'bg-transparent text-gray-800 border-transparent hover:bg-gray-100'
  }
  return (
    <button className={`${base} ${variants[variant] || ''} ${sizes[size] || ''} ${className}`} {...props}>
      {children}
    </button>
  )
}
