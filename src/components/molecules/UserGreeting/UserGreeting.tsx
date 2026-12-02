import { BrandMark } from '@/components/atoms/BrandMark/BrandMark'
import './UserGreeting.css'

export function UserGreeting({ name }: { name?: string }) {
  return <div className="user-greeting"><BrandMark /><p>{name ? `Hola, ${name}` : 'VolumeLab'}</p></div>
}
