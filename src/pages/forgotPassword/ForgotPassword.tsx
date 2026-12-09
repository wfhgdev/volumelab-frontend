import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/atoms/button/Button'
import { Card } from '@/components/atoms/card/Card'
import { Logo } from '@/components/atoms/Logo/Logo'
import { TextLink } from '@/components/atoms/textLink/TextLink'
import { AuthLayout } from '@/components/templates/authLayout/AuthLayout'
import { PATHS } from '@/routes/paths'

export function ForgotPassword() {
  const navigate = useNavigate()

  return (
    <AuthLayout
      footer={
        <>
          ¿Recordaste tu contraseña?{' '}
          <TextLink to={PATHS.LOGIN} className="underline">
            Iniciar sesión
          </TextLink>
        </>
      }
    >
      <Logo />
      <h1 className="mt-6 text-center text-[22px] font-bold tracking-[0.05em] text-accent-light">
        RECUPERAR CONTRASEÑA
      </h1>

      <Card className="mt-12 w-full max-w-[340px] space-y-4 text-center">
        <p className="text-sm leading-relaxed text-white">
          El restablecimiento automático de contraseña todavía no está disponible en VolumeLab.
        </p>
        <p className="text-sm leading-relaxed text-muted">
          Para recuperar el acceso a tu cuenta, ponte en contacto con un administrador del equipo indicando el email con el que te registraste.
        </p>
        <div className="pt-2">
          <Button type="button" onClick={() => navigate(PATHS.LOGIN)}>
            Volver a iniciar sesión
          </Button>
        </div>
      </Card>
    </AuthLayout>
  )
}
