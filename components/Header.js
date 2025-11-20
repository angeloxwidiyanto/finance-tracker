'use client';

import { usePathname } from 'next/navigation';
import ProfileDropdown from './ProfileDropdown';
import styles from './Header.module.css';

export default function Header() {
    const pathname = usePathname();

    const getTitle = (path) => {
        switch (path) {
            case '/':
                return 'Dashboard';
            case '/wallets':
                return 'Wallets';
            case '/analysis':
                return 'Analysis';
            case '/cards':
                return 'Cards';
            case '/reimbursements':
                return 'Reimbursements';
            case '/savings':
                return 'Savings';
            case '/settings':
                return 'Settings';
            default:
                return 'Finance Tracker';
        }
    };

    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <h1 className={styles.title}>{getTitle(pathname)}</h1>
                <div className={styles.profileWrapper}>
                    <ProfileDropdown />
                </div>
            </div>
        </header>
    );
}
