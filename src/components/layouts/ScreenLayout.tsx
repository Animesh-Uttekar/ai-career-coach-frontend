
import React from 'react'
import { cn } from '@/lib/utils'

interface ScreenLayoutProps {
  children: React.ReactNode
  className?: string
  
  includeNavPadding?: boolean
  
  includeBottomPadding?: boolean
  
  includeSafeArea?: boolean
  
  background?: 'default' | 'gray' | 'gradient-blue' | 'gradient-purple' | 'white'
  
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl' | '5xl' | '6xl' | '7xl' | 'full'
  
  centered?: boolean
  
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
  
  fullHeight?: 'screen' | 'min-screen' | 'none'
  
  scrollable?: boolean
  
  hideScrollbar?: boolean
}

export const ScreenLayout: React.FC<ScreenLayoutProps> = ({
  children,
  className = '',
  includeNavPadding = true,
  includeBottomPadding = true,
  includeSafeArea = true,
  background = 'default',
  maxWidth = '7xl',
  centered = true,
  padding = 'md',
  fullHeight = 'min-screen',
  scrollable = true,
  hideScrollbar = false
}) => {
  const getBackgroundClass = () => {
    switch (background) {
      case 'gray': return 'bg-gray-50'
      case 'gradient-blue': return 'bg-gradient-to-br from-blue-50 via-white to-primary-50'
      case 'gradient-purple': return 'bg-gradient-to-br from-purple-50 to-blue-50'
      case 'white': return 'bg-white'
      default: return ''
    }
  }

  const getMaxWidthClass = () => {
    switch (maxWidth) {
      case 'sm': return 'max-w-sm'
      case 'md': return 'max-w-md'
      case 'lg': return 'max-w-lg'
      case 'xl': return 'max-w-xl'
      case '2xl': return 'max-w-2xl'
      case '4xl': return 'max-w-4xl'
      case '5xl': return 'max-w-5xl'
      case '6xl': return 'max-w-6xl'
      case '7xl': return 'max-w-7xl'
      case 'full': return 'max-w-full'
      default: return 'max-w-7xl'
    }
  }

  const getPaddingClass = () => {
    switch (padding) {
      case 'none': return ''
      case 'sm': return 'px-3 sm:px-4 md:px-6'
      case 'md': return 'px-4 sm:px-6 md:px-8 lg:px-10'
      case 'lg': return 'px-6 sm:px-8 md:px-10 lg:px-12'
      case 'xl': return 'px-8 sm:px-12 md:px-16 lg:px-20'
      default: return 'px-4 sm:px-6 md:px-8 lg:px-10'
    }
  }

  const getFullHeightClass = () => {
    switch (fullHeight) {
      case 'screen': return 'h-screen'
      case 'min-screen': return 'min-h-screen'
      case 'none': return ''
      default: return 'min-h-screen'
    }
  }

  const containerClasses = cn(
    getFullHeightClass(),
    getBackgroundClass(),
    includeNavPadding && 'pt-16', 
    includeBottomPadding && 'pb-6 sm:pb-8 md:pb-10',
    includeSafeArea && 'safe-top safe-bottom', 
    scrollable && 'overflow-y-auto smooth-scroll',
    hideScrollbar && 'hide-scrollbar',
    className
  )

  const contentClasses = cn(
    getMaxWidthClass(),
    centered && 'mx-auto',
    getPaddingClass(),
    'w-full'
  )

  return (
    <div className={containerClasses}>
      <div className={contentClasses}>
        {children}
      </div>
    </div>
  )
}

export default ScreenLayout