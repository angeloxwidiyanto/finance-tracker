'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AuthForm from '@/components/AuthForm'
import AuthModal from '@/components/AuthModal'

export default function LoginPage() {
    const router = useRouter()

    const handleClose = () => {
        router.push('/')
    }

    return (
        <AuthModal onClose={handleClose}>
            <AuthForm />
        </AuthModal>
    )
}

