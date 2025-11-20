'use client';

import { useFinance } from '@/lib/financeContext';
import { ChipIcon } from './Icons';
import styles from './WalletCard.module.css';

export default function WalletCard({ wallet, onDelete }) {
    const { formatMoney } = useFinance();

    return (
        <div className={styles.card} data-type={wallet.type}>
            <div className={styles.bgPattern}></div>
            <div className={styles.top}>
                <ChipIcon />
                <button onClick={() => onDelete(wallet.id)} className={styles.deleteBtn}>
                    ×
                </button>
            </div>
            <div className={styles.balance}>
                {formatMoney(wallet.balance)}
            </div>
            <div className={styles.bottom}>
                <div className={styles.name}>{wallet.name}</div>
                <div className={styles.type}>{wallet.type}</div>
            </div>
        </div>
    );
}
