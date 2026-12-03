import logoImage from '@/assets/img/volumeLabLogo.png'
import './Logo.css'

type LogoProps = {
  size?: number
  className?: string
}

export function Logo({ size = 102, className = '' }: LogoProps) {
  return (
    <img
      src={logoImage}
      width={size}
      height={size}
      className={`volume-lab-logo ${className}`.trim()}
      alt="Logotipo de VolumeLab V.L."
    />
  )
}
