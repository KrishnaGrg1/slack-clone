import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'

interface DetailRowProps {
  label: string
  value: string
  copyable?: boolean
  className?: string
}

export function DetailRow({
  label,
  value,
  copyable = false,
  className,
}: DetailRowProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard access may be unavailable.
    }
  }

  return (
    <div
      className={cn(
        'flex min-w-0 items-start justify-between gap-4 py-1',
        className,
      )}
    >
      <span className="shrink-0 text-sm text-muted-foreground">{label}</span>

      <div className="flex min-w-0 items-center gap-2">
        <span className="truncate text-right text-sm font-medium" title={value}>
          {value}
        </span>

        {copyable && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
            onClick={handleCopy}
            aria-label={`Copy ${label}`}
          >
            {copied ? (
              <Check className="size-3.5 text-green-500" />
            ) : (
              <Copy className="size-3.5" />
            )}
          </Button>
        )}
      </div>
    </div>
  )
}
