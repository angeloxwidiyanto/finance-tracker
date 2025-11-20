'use client';

import { PlusIcon } from './Icons';
import styles from './FloatingAddButton.module.css';

export default function FloatingAddButton({ onClick }) {
    return (
        <button className={styles.fab} onClick={onClick} aria-label="Add Transaction">
            <PlusIcon />
        </button>
    );
}
