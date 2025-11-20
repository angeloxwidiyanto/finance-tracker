'use client';

import { useState } from 'react';
import FloatingAddButton from './FloatingAddButton';
import TransactionForm from './TransactionForm';
import styles from './GlobalAddTransaction.module.css';

export default function GlobalAddTransaction() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <FloatingAddButton onClick={() => setIsOpen(true)} />

            {isOpen && (
                <div className={styles.overlay} onClick={() => setIsOpen(false)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <TransactionForm onClose={() => setIsOpen(false)} />
                    </div>
                </div>
            )}
        </>
    );
}
