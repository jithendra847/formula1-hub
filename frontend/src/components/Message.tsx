import type { ReactNode } from 'react'
import './Message.css'

type MessageProps = {
  title: string
  children?: ReactNode
}

// Shown in place of content that is loading, missing or failed.
export function Message({ title, children }: MessageProps) {
  return (
    <div className="message" role="status">
      <p className="message__title">{title}</p>
      {children && <p className="message__text">{children}</p>}
    </div>
  )
}

export function LoadError() {
  return (
    <Message title="This data could not be loaded.">
      It may not exist, or the F1 Hub server may be busy or not running. Please try
      again in a minute.
    </Message>
  )
}
