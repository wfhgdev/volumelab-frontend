import type { ReactNode } from 'react'
import './HomeLayout.css'

export function HomeLayout({ header, children }: { header: ReactNode; children: ReactNode }) {
  return <div className="home-layout">{header}<main id="home-content" className="home-layout__content">{children}</main></div>
}
