'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ProfileIcon, SettingsIcon } from './Icons';
import styles from './ProfileDropdown.module.css';

export default function ProfileDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        // Load theme from localStorage
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        }

        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [dropdownRef]);

    const toggleTheme = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';

        if (newTheme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'dark');
        }
        setIsOpen(false);
    };

    return (
        <div className={styles.container} ref={dropdownRef}>
            <button
                className={styles.button}
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Profile Menu"
            >
                <ProfileIcon />
            </button>

            {isOpen && (
                <div className={styles.dropdown}>
                    <Link href="/settings" className={styles.item} onClick={() => setIsOpen(false)}>
                        Settings
                    </Link>
                    <button className={styles.item} onClick={() => {
                        alert('Auth flow not implemented yet');
                        setIsOpen(false);
                    }}>
                        Sign In / Sign Up
                    </button>
                    <div className={styles.divider} />
                    <button className={styles.item} onClick={toggleTheme}>
                        Toggle Light/Dark Mode
                    </button>
                </div>
            )}
        </div>
    );
}
