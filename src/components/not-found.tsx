import { Link } from '@tanstack/react-router'
import React from 'react'

import { Button } from '@/components/ui/button'

export function NotFound({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center space-y-2 p-6 md:p-10">
      <div className="text-muted-foreground">
        {children || <p>The page you are looking for does not exist.</p>}
      </div>
      <p className="flex flex-wrap items-center gap-2">
        <Button onClick={() => window.history.back()}>Go back</Button>
        <Button asChild variant="outline">
          <Link to="/">Start over</Link>
        </Button>
      </p>
    </div>
  )
}
