import { Logo } from '@/components/atoms/Logo/Logo'
import './UserGreeting.css'

export function UserGreeting({ name }: { name?: string }) {
  return (
    <div className="user-greeting">
      <div className="user-greeting__logo">
        <Logo size={36} />
      </div>
      <p>{name ? `Hola, ${name}` : 'VolumeLab'}</p>
    </div>
  )
}
