'use client';

import { useState } from 'react';
import { useFinance } from '@/lib/financeContext';
import WalletCard from '@/components/WalletCard';
import styles from './page.module.css';

export default function WalletsPage() {
    const { wallets, addWallet, deleteWallet } = useFinance();
    const [isAdding, setIsAdding] = useState(false);
    const [newWallet, setNewWallet] = useState({ name: '', balance: '', type: 'Cash' });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!newWallet.name || !newWallet.balance) return;

        addWallet({
            ...newWallet,
            balance: parseFloat(newWallet.balance)
        });
        setNewWallet({ name: '', balance: '', type: 'Cash' });
        setIsAdding(false);
    };

    return (
        <main className="container">
            <header className={styles.header}>
                <h1>My Wallets</h1>
            </header>

            {isAdding && (
                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label>Wallet Name</label>
                        <input
                            type="text"
                            value={newWallet.name}
                            onChange={(e) => setNewWallet({ ...newWallet, name: e.target.value })}
                            placeholder="e.g., Main Bank"
                            className={styles.input}
                            autoFocus
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label>Initial Balance</label>
                        <input
                            type="number"
                            value={newWallet.balance}
                            onChange={(e) => setNewWallet({ ...newWallet, balance: e.target.value })}
                            placeholder="0.00"
                            className={styles.input}
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label>Type</label>
                        <select
                            value={newWallet.type}
                            onChange={(e) => setNewWallet({ ...newWallet, type: e.target.value })}
                            className={styles.select}
                        >
                            <option value="Cash">Cash</option>
                            <option value="Bank">Bank</option>
                            <option value="E-Wallet">E-Wallet</option>
                        </select>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button type="button" className="btn" onClick={() => setIsAdding(false)} style={{ flex: 1, background: 'var(--card)', border: '1px solid var(--border)' }}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                            Save Wallet
                        </button>
                    </div>
                </form>
            )}

            {!isAdding && wallets.length === 0 ? (
                <div className={styles.emptyState}>
                    <div className={styles.walletIllustration}>
                        <div className={styles.cardStack}></div>
                    </div>
                    <h2 className={styles.emptyTitle}>No Wallets Yet</h2>
                    <p className={styles.emptyDesc}>
                        Add a wallet to start tracking your income, expenses, and transfers.
                    </p>
                    <button className={styles.addWalletBtn} onClick={() => setIsAdding(true)}>
                        <span>+</span> Add New Wallet
                    </button>
                </div>
            ) : (
                <div className={styles.grid}>
                    {wallets.map(wallet => (
                        <WalletCard
                            key={wallet.id}
                            wallet={wallet}
                            onDelete={deleteWallet}
                        />
                    ))}
                    {!isAdding && (
                        <div className={styles.addWalletCard} onClick={() => setIsAdding(true)}>
                            <div className={styles.plusIcon}>+</div>
                            <span>Add Another Wallet</span>
                        </div>
                    )}
                </div>
            )}
        </main>
    );
}
