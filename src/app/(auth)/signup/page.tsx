'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import toast from 'react-hot-toast'

export default function SignupPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{
    email?: string
    password?: string
    confirmPassword?: string
  }>({})

  function validate() {
    const newErrors: typeof errors = {}
    if (!email.trim()) newErrors.email = "L'email est requis"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = 'Email invalide'
    if (!password) newErrors.password = 'Le mot de passe est requis'
    else if (password.length < 6)
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères'
    if (!confirmPassword) newErrors.confirmPassword = 'Veuillez confirmer votre mot de passe'
    else if (password !== confirmPassword)
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas'
    return newErrors
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    setErrors({})
    setLoading(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) {
        if (error.message.includes('already registered')) {
          toast.error('Cet email est déjà utilisé')
        } else {
          toast.error(error.message)
        }
        return
      }
      toast.success('Compte créé ! Vérifiez votre email pour confirmer.')
      router.push('/login')
    } catch {
      toast.error('Une erreur inattendue est survenue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md">
      {/* Card */}
      <div className="rounded-3xl bg-white border border-gray-100 shadow-2xl shadow-indigo-100/50 p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-lg mb-4">
            <span className="text-2xl text-white font-bold">P</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Créer un compte</h1>
          <p className="text-gray-500 mt-1 text-sm">Commencez gratuitement, sans carte bancaire</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Adresse email"
            type="email"
            placeholder="vous@exemple.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setErrors((prev) => ({ ...prev, email: undefined }))
            }}
            error={errors.email}
            autoComplete="email"
          />
          <Input
            label="Mot de passe"
            type="password"
            placeholder="Minimum 6 caractères"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setErrors((prev) => ({ ...prev, password: undefined }))
            }}
            error={errors.password}
            autoComplete="new-password"
          />
          <Input
            label="Confirmer le mot de passe"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              setErrors((prev) => ({ ...prev, confirmPassword: undefined }))
            }}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />

          <Button type="submit" loading={loading} size="lg" className="mt-2 w-full">
            Créer un compte
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          Déjà un compte ?{' '}
          <Link
            href="/login"
            className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline transition-colors"
          >
            Se connecter
          </Link>
        </div>
      </div>

      <p className="text-center text-xs text-gray-400 mt-6">
        En créant un compte, vous acceptez nos{' '}
        <Link href="#" className="hover:text-gray-600 underline">
          Conditions d'utilisation
        </Link>
      </p>
    </div>
  )
}
