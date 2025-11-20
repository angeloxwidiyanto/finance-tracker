'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import styles from './AuthForm.module.css'

export default function AuthForm() {
    const [activeTab, setActiveTab] = useState('signin')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)
    const router = useRouter()
    const supabase = createClient()

    const handleLogin = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError(null)
        setSuccess(null)

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            setError(error.message)
            setLoading(false)
        } else {
            router.refresh()
            router.push('/')
        }
    }

    const handleSignUp = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError(null)
        setSuccess(null)

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: `${location.origin}/auth/callback`,
            },
        })

        if (error) {
            setError(error.message)
            setLoading(false)
        } else {
            setSuccess('Check your email for the confirmation link!')
            setLoading(false)
        }
    }

    return (
        <div style={{ width: '100%' }}>
            {/* Header */}
            <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
                <h2 style={{
                    fontSize: '28px',
                    fontWeight: '700',
                    color: 'var(--foreground)',
                    marginBottom: '0.5rem'
                }}>
                    Welcome Back
                </h2>
                <p className={styles.subtitle}>
                    {activeTab === 'signin' ? 'Sign in to continue' : 'Create your account'}
                </p>
            </div>

            {/* Tab Navigation */}
            <div className={styles.tabContainer}>
                <button
                    onClick={() => {
                        setActiveTab('signin')
                        setError(null)
                        setSuccess(null)
                    }}
                    className={`${styles.tabButton} ${activeTab === 'signin' ? styles.active : ''}`}
                >
                    Sign In
                </button>
                <button
                    onClick={() => {
                        setActiveTab('signup')
                        setError(null)
                        setSuccess(null)
                    }}
                    className={`${styles.tabButton} ${activeTab === 'signup' ? styles.active : ''}`}
                >
                    Sign Up
                </button>
            </div>

            {/* Form */}
            <form onSubmit={activeTab === 'signin' ? handleLogin : handleSignUp}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className={styles.formField}>
                        <label htmlFor="email" className={styles.label}>
                            Email Address
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className={styles.input}
                        />
                    </div>

                    <div className={styles.formField}>
                        <label htmlFor="password" className={styles.label}>
                            Password
                        </label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete={activeTab === 'signin' ? 'current-password' : 'new-password'}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className={styles.input}
                        />
                    </div>
                </div>

                {error && (
                    <div className={styles.errorMessage}>
                        {error}
                    </div>
                )}

                {success && (
                    <div className={styles.successMessage}>
                        {success}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className={styles.submitButton}
                >
                    {loading ? 'Loading...' : activeTab === 'signin' ? 'Sign In' : 'Create Account'}
                </button>
            </form>
        </div>
    )
}
