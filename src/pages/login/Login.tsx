import { useLocation } from 'react-router-dom'
import { Logo } from '@/components/atoms/Logo/Logo'
import { TextLink } from '@/components/atoms/TextLink/TextLink'
import { LoginForm } from '@/components/organisms/LoginForm/LoginForm'
import { AuthLayout } from '@/components/templates/AuthLayout/AuthLayout'
import { useAuth } from '@/hooks/useAuth'
import { PATHS } from '@/routes/paths'

type LoginProps = {
  onLoginSuccess: (token: string) => void
}

type LoginLocationState = {
  registrationSuccess?: string
}

export function Login({ onLoginSuccess }: LoginProps) {
  const { login } = useAuth(onLoginSuccess)
  const location = useLocation()
  const registrationSuccess = (location.state as LoginLocationState | null)?.registrationSuccess

  return (
    <AuthLayout
      footer={
        <>
          ¿No tienes cuenta?{' '}
          <TextLink to={PATHS.REGISTER} className="underline">
            Crear cuenta
          </TextLink>
        </>
      }
    >
      <Logo />
      <h1 className="mt-6 text-center text-[22px] font-bold tracking-[0.05em] text-accent-light">
        BIENVENIDO A VOLUMELAB
      </h1>
      <div className={`${registrationSuccess ? 'mt-12' : 'mt-24'} w-full max-w-[280px]`}>
        {registrationSuccess && (
          <p
            role="status"
            className="mb-8 rounded-lg border border-accent-light/40 bg-accent-soft px-4 py-3 text-center text-sm text-accent-light"
          >
            {registrationSuccess}
          </p>
        )}
        <LoginForm onSubmit={login} />
      </div>
    </AuthLayout>
  )
}
