'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HomeIcon, WalletIcon, ReimburseIcon, PlusIcon, SavingsIcon, AnalysisIcon, CardsIcon, MoreIcon, SettingsIcon } from './Icons';
import styles from './Navigation.module.css';

export default function Navigation() {
    const pathname = usePathname();
    const [showMore, setShowMore] = useState(false);

    const isActive = (path) => pathname === path;
    const isMoreActive = ['/cards', '/reimbursements', '/savings', '/settings'].includes(pathname);

    return (
        <>
            {showMore && (
                <>
                    <div className={styles.menuOverlay} onClick={() => setShowMore(false)} />
                    <div className={styles.moreMenu}>
                        <Link href="/cards" className={styles.menuItem} onClick={() => setShowMore(false)}>
                            <CardsIcon active={isActive('/cards')} />
                            <span>Cards</span>
                        </Link>
                        <Link href="/reimbursements" className={styles.menuItem} onClick={() => setShowMore(false)}>
                            <ReimburseIcon active={isActive('/reimbursements')} />
                            <span>Reimburse</span>
                        </Link>
                        <Link href="/savings" className={styles.menuItem} onClick={() => setShowMore(false)}>
                            <SavingsIcon active={isActive('/savings')} />
                            <span>Savings</span>
                        </Link>
                        <Link href="/settings" className={styles.menuItem} onClick={() => setShowMore(false)}>
                            <SettingsIcon active={isActive('/settings')} />
                            <span>Settings</span>
                        </Link>
                    </div>
                </>
            )}
            <nav className={styles.nav}>
                <Link href="/" className={`${styles.navItem} ${isActive('/') ? styles.active : ''}`}>
                    <HomeIcon active={isActive('/')} />
                    <span className={styles.text}>Home</span>
                </Link>
                <Link href="/wallets" className={`${styles.navItem} ${isActive('/wallets') ? styles.active : ''}`}>
                    <WalletIcon active={isActive('/wallets')} />
                    <span className={styles.text}>Wallets</span>
                </Link>
                <Link href="/analysis" className={`${styles.navItem} ${isActive('/analysis') ? styles.active : ''}`}>
                    <AnalysisIcon active={isActive('/analysis')} />
                    <span className={styles.text}>Analysis</span>
                </Link>
                <button
                    className={`${styles.navItem} ${isMoreActive ? styles.active : ''}`}
                    onClick={() => setShowMore(!showMore)}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                >
                    <MoreIcon active={isMoreActive || showMore} />
                    <span className={styles.text}>More</span>
                </button>
            </nav>
        </>
    );
}
