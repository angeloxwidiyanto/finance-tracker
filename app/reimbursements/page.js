'use client';

import { useState } from 'react';
import { useFinance } from '@/lib/financeContext';
import styles from './page.module.css';

export default function Reimbursements() {
    const { transactions, markAsReimbursed, currency, reimbursementCategories } = useFinance();
    const [selectedId, setSelectedId] = useState(null);
    const [reimburseAmount, setReimburseAmount] = useState('');

    const reimbursableTransactions = transactions.filter(t => t.isReimbursable);
    const pending = reimbursableTransactions.filter(t => !t.reimbursedDate);
    const history = reimbursableTransactions.filter(t => t.reimbursedDate);

    // Calculate total pending amount (considering partial payments and limits)
    const totalPending = pending.reduce((sum, t) => {
        const paid = parseFloat(t.paidAmount || 0);
        const limit = parseFloat(t.reimbursableAmount || t.amount);
        const remaining = limit - paid;
        return sum + remaining;
    }, 0);

    const handleReimburseClick = (t) => {
        const paid = parseFloat(t.paidAmount || 0);
        const limit = parseFloat(t.reimbursableAmount || t.amount);
        const remaining = limit - paid;

        setSelectedId(t.id);
        setReimburseAmount(remaining.toString());
    };

    const confirmReimburse = () => {
        if (!selectedId || !reimburseAmount) return;
        markAsReimbursed(selectedId, reimburseAmount);
        setSelectedId(null);
        setReimburseAmount('');
    };

    return (
        <main className="container">
            <header className={styles.header}>
                <h1>Reimbursements</h1>
            </header>

            <div className={styles.categoryGrid}>
                {reimbursementCategories.map(cat => {
                    // Calculate pending for this category
                    const catPending = pending
                        .filter(t => t.reimbursementCategoryId === cat.id)
                        .reduce((sum, t) => {
                            const paid = parseFloat(t.paidAmount || 0);
                            const limit = parseFloat(t.reimbursableAmount || t.amount);
                            return sum + (limit - paid);
                        }, 0);

                    // Calculate reimbursed (income) for this category
                    // We look for income transactions that have this reimbursementCategoryId
                    const catReimbursed = transactions
                        .filter(t => t.type === 'income' && t.isReimbursement && t.reimbursementCategoryId === cat.id)
                        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

                    return (
                        <div key={cat.id} className={styles.categoryCard}>
                            <div className={styles.catHeader}>
                                <span className={styles.catName}>{cat.name}</span>
                                <span className={styles.catBudget}>
                                    Budget: {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(cat.budget)}
                                </span>
                            </div>
                            <div className={styles.catStats}>
                                <div className={styles.statItem}>
                                    <span className={styles.statLabel}>Pending</span>
                                    <span className={styles.statValue} style={{ color: '#f0ad4e' }}>
                                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(catPending)}
                                    </span>
                                </div>
                                <div className={styles.statItem}>
                                    <span className={styles.statLabel}>Reimbursed</span>
                                    <span className={styles.statValue} style={{ color: '#5cb85c' }}>
                                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(catReimbursed)}
                                    </span>
                                </div>
                            </div>
                            <div className={styles.progressBar}>
                                <div
                                    className={styles.progressFill}
                                    style={{ width: `${Math.min((catReimbursed / cat.budget) * 100, 100)}%` }}
                                ></div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className={styles.sectionTitle}>Pending</div>
            {pending.length === 0 ? (
                <div className="card">
                    <p>No pending reimbursements.</p>
                </div>
            ) : (
                <div className={styles.list}>
                    {pending.map(t => {
                        const paid = parseFloat(t.paidAmount || 0);
                        const limit = parseFloat(t.reimbursableAmount || t.amount);
                        const remaining = limit - paid;
                        const isPartiallyPaid = paid > 0;

                        return (
                            <div key={t.id} className={styles.item}>
                                <div className={styles.details}>
                                    <div className={styles.topRow}>
                                        <div className={styles.category}>{t.category}</div>
                                        {isPartiallyPaid && <span className={styles.badge}>Partially Paid</span>}
                                    </div>
                                    <div className={styles.desc}>{t.description}</div>
                                    <div className={styles.date}>{new Date(t.date).toLocaleDateString()}</div>
                                    {isPartiallyPaid && (
                                        <div className={styles.progress}>
                                            Paid: {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(paid)} / {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(limit)}
                                        </div>
                                    )}
                                    {t.reimbursableAmount && (
                                        <div className={styles.limitInfo}>
                                            Limit: {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(parseFloat(t.reimbursableAmount))}
                                        </div>
                                    )}
                                </div>
                                <div className={styles.actions}>
                                    <div className={styles.amount}>
                                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(remaining)}
                                        <span className={styles.label}>remaining</span>
                                    </div>
                                    {selectedId === t.id ? (
                                        <div className={styles.reimburseInput}>
                                            <input
                                                type="number"
                                                value={reimburseAmount}
                                                onChange={(e) => setReimburseAmount(e.target.value)}
                                                className={styles.input}
                                                autoFocus
                                            />
                                            <div className={styles.btnGroup}>
                                                <button onClick={confirmReimburse} className="btn btn-primary btn-sm">✓</button>
                                                <button onClick={() => setSelectedId(null)} className="btn btn-secondary btn-sm">✕</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => handleReimburseClick(t)}
                                            className="btn btn-primary"
                                        >
                                            Reimburse
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {history.length > 0 && (
                <>
                    <div className={styles.sectionTitle} style={{ marginTop: '2rem' }}>History</div>
                    <div className={styles.list}>
                        {history.map(t => (
                            <div key={t.id} className={`${styles.item} ${styles.historyItem}`}>
                                <div className={styles.details}>
                                    <div className={styles.topRow}>
                                        <div className={styles.category}>{t.category}</div>
                                        <span className={styles.badgeSuccess}>Paid</span>
                                    </div>
                                    <div className={styles.desc}>{t.description}</div>
                                    <div className={styles.date}>Reimbursed: {new Date(t.reimbursedDate).toLocaleDateString()}</div>
                                </div>
                                <div className={styles.amount}>
                                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(t.amount)}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </main>
    );
}
