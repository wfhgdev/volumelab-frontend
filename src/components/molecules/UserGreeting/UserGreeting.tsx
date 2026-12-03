import { Logo } from '@/components/atoms/Logo/Logo'
import './UserGreeting.css'

export function UserGreeting({ name }: { name?: string }) {
  return <div className="user-greeting"><Logo size={36} /><p>{name ? `Hola, ${name}` : 'VolumeLab'}</p></div>
}
