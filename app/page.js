'use client';

import Link from 'next/link';
import { useFinance } from '@/lib/financeContext';
import TransactionList from '@/components/TransactionList';
import WalletCard from '@/components/WalletCard';
import styles from './page.module.css';

export default function Home() {
    const { wallets, transactions, deleteWallet, currency } = useFinance();

    // Calculate Totals
    const totalBalance = wallets.reduce((sum, w) => sum + parseFloat(w.balance), 0);

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const monthlyStats = transactions.reduce((stats, t) => {
        const tDate = new Date(t.date);
        if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
            if (t.type === 'income') {
                stats.income += parseFloat(t.amount);
            } else {
                stats.expense += parseFloat(t.amount);
            }
        }
        return stats;
    }, { income: 0, expense: 0 });

    return (
        <main className="container">
            <header className={styles.header}>
                <div className={styles.headerTop}>
                    <h1>Dashboard</h1>
                </div>
            </header>

            <div className={styles.balanceCard}>
                <div className={styles.balanceLabel}>Total Balance</div>
                <div className={styles.balanceAmount}>
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(totalBalance)}
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2>My Wallets</h2>
                    <Link href="/wallets" className={styles.seeAll}>See All</Link>
                </div>
                <div className={styles.walletScroll}>
                    {wallets.map(wallet => (
                        <WalletCard
                            key={wallet.id}
                            wallet={wallet}
                            onDelete={deleteWallet}
                        />
                    ))}
                    <Link href="/wallets" className={styles.addWalletCard}>
                        <div className={styles.addIcon}>+</div>
                        <span>Add Wallet</span>
                    </Link>
                </div>
            </div>

            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Income</div>
                    <div className={`${styles.statAmount} ${styles.income} `}>
                        +{new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(monthlyStats.income)}
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statLabel}>Expense</div>
                    <div className={`${styles.statAmount} ${styles.expense} `}>
                        -{new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(monthlyStats.expense)}
                    </div>
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2>Transactions</h2>
                </div>

                <TransactionList transactions={transactions} />
            </div>
        </main>
    )
}
