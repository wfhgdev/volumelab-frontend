import { useNavigate } from 'react-router-dom'
import { Logo } from '@/components/atoms/Logo/Logo'
import { TextLink } from '@/components/atoms/textLink/TextLink'
import { RegisterForm } from '@/components/organisms/registerForm/RegisterForm'
import { AuthLayout } from '@/components/templates/authLayout/AuthLayout'
import { PATHS } from '@/routes/paths'
import { register } from '@/services/authService'
import type { RegisterPayload } from '@/types/auth'

export function Register() {
  const navigate = useNavigate()

  async function handleRegister(payload: RegisterPayload) {
    await register(payload)
    navigate(PATHS.LOGIN, {
      replace: true,
      state: {
        registrationSuccess: 'Cuenta creada correctamente. Ya puedes iniciar sesión.',
      },
    })
  }

  return (
    <AuthLayout
      footer={
        <>
          ¿Ya tienes cuenta?{' '}
          <TextLink to={PATHS.LOGIN} className="underline">
            Inicia sesión
          </TextLink>
        </>
      }
    >
      <Logo />
      <h1 className="mt-6 text-center text-[22px] font-bold tracking-[0.05em] text-accent-light">
        CREA TU CUENTA EN VOLUMELAB
      </h1>
      <div className="mt-10 w-full max-w-[320px]">
        <RegisterForm onSubmit={handleRegister} />
      </div>
    </AuthLayout>
  )
}
