'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ProfileIcon, SettingsIcon } from './Icons';
import styles from './ProfileDropdown.module.css';

export default function ProfileDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    const [user, setUser] = useState(null);
    const dropdownRef = useRef(null);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        // Load theme from localStorage
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        }

        // Check auth state and listen for changes
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
        };
        getUser();

        // Subscribe to auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            subscription.unsubscribe();
        };
    }, [dropdownRef, supabase]);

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

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        setUser(null);
        setIsOpen(false);
        router.refresh();
        router.push('/login');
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
                    <div className={styles.userInfo}>
                        {user ? (
                            <span className={styles.userEmail}>{user.email}</span>
                        ) : (
                            <span className={styles.userEmail}>Guest</span>
                        )}
                    </div>
                    <div className={styles.divider} />
                    <Link href="/settings" className={styles.item} onClick={() => setIsOpen(false)}>
                        Settings
                    </Link>

                    {user ? (
                        <button className={styles.item} onClick={handleSignOut}>
                            Sign Out
                        </button>
                    ) : (
                        <Link href="/login" className={styles.item} onClick={() => setIsOpen(false)}>
                            Sign In
                        </Link>
                    )}

                    <div className={styles.divider} />
                    <button className={styles.item} onClick={toggleTheme}>
                        Toggle Light/Dark Mode
                    </button>
                </div>
            )}
        </div>
    );
}
