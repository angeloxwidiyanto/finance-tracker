'use client';

import { useFinance } from '@/lib/financeContext';
import styles from './TransactionList.module.css';

export default function TransactionList({ transactions }) {
    const { currency, wallets, creditCards } = useFinance();

    if (transactions.length === 0) {
        return <div className={styles.empty}>No transactions yet.</div>;
    }

    return (
        <div className={styles.list}>
            {transactions.map(t => {
                // Resolve source name
                let sourceName = '';
                if (t.type === 'expense') {
                    if (t.source === 'wallet') {
                        const wallet = wallets.find(w => w.id === t.walletId);
                        sourceName = wallet ? wallet.name : 'Unknown Wallet';
                    } else if (t.source === 'credit_card') {
                        const card = creditCards.find(c => c.id === t.creditCardId);
                        sourceName = card ? card.name : 'Unknown Card';
                    }
                } else if (t.type === 'income' || t.type === 'saving') {
                    const wallet = wallets.find(w => w.id === t.walletId);
                    sourceName = wallet ? wallet.name : 'Unknown Wallet';
                }

                return (
                    <div key={t.id} className={styles.item}>
                        <div className={styles.icon} data-type={t.type}>
                            {t.type === 'income' ? '↓' : '↑'}
                        </div>
                        <div className={styles.details}>
                            <div className={styles.top}>
                                <span className={styles.category}>{t.category || 'Uncategorized'}</span>
                                <span className={`${styles.amount} ${t.type === 'income' ? styles.income : styles.expense}`}>
                                    {t.type === 'income' ? '+' : '-'}
                                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(t.amount)}
                                </span>
                            </div>
                            <div className={styles.bottom}>
                                <span className={styles.desc}>{t.description}</span>
                                <span className={styles.date}>{new Date(t.date).toLocaleDateString()}</span>
                            </div>
                            <div className={styles.tags}>
                                {sourceName && <span className={styles.sourceTag}>{sourceName}</span>}
                                {t.isReimbursable && <span className={styles.badge}>Reimbursable</span>}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
