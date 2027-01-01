import type { ReactNode } from 'react'
import TryAgain from './TryAgain'
import './Message.css'

type MessageProps = {
  title: string
  children?: ReactNode
}

// Shown in place of content that is missing.
export function Message({ title, children }: MessageProps) {
  return (
    <div className="message" role="status">
      <p className="message__title">{title}</p>
      {children && <p className="message__text">{children}</p>}
    </div>
  )
}

// Shown in place of content that did not arrive.
export function LoadError({ reason = 'The F1 Hub server may be busy or not running.' }) {
  return (
    <div className="message" role="alert">
      <p className="message__title">This data could not be loaded.</p>
      <p className="message__text">{reason}</p>
      <TryAgain />
    </div>
  )
}
