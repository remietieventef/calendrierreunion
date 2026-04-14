'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { createPage } from '@/app/(dashboard)/dashboard/actions'
import toast from 'react-hot-toast'

interface CreatePageModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreatePageModal({ open, onOpenChange }: CreatePageModalProps) {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Le titre est requis')
      return
    }
    setError('')
    setLoading(true)
    try {
      const result = await createPage(title.trim())
      if (result.error) {
        toast.error(result.error)
        return
      }
      toast.success('Page créée avec succès !')
      onOpenChange(false)
      setTitle('')
      router.push(`/editor/${result.pageId}`)
    } catch {
      toast.error('Une erreur est survenue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Créer une nouvelle page"
      description="Donnez un titre à votre page pour commencer."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Titre de la page"
          placeholder="Ex: Ma page de présentation"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            setError('')
          }}
          error={error}
          autoFocus
        />

        <div className="flex gap-3 justify-end pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Annuler
          </Button>
          <Button type="submit" loading={loading}>
            Créer la page
          </Button>
        </div>
      </form>
    </Modal>
  )
}
