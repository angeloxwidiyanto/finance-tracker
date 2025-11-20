'use client'

import { useEffect } from 'react'
import styles from './AuthModal.module.css'

export default function AuthModal({ children, onClose }) {
    useEffect(() => {
        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden'

        // Handle ESC key
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                onClose?.()
            }
        }

        document.addEventListener('keydown', handleEsc)

        return () => {
            document.body.style.overflow = 'unset'
            document.removeEventListener('keydown', handleEsc)
        }
    }, [onClose])

    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose?.()
        }
    }

    return (
        <div className={styles.backdrop} onClick={handleBackdropClick}>
            <div className={styles.modal}>
                {onClose && (
                    <button
                        className={styles.closeButton}
                        onClick={onClose}
                        aria-label="Close modal"
                    >
                        ×
                    </button>
                )}
                {children}
            </div>
        </div>
    )
}
