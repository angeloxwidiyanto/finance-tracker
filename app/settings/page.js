'use client';

import { useState } from 'react';
import { useFinance } from '@/lib/financeContext';
import styles from './page.module.css';

const CURRENCIES = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah' },
    { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
];

export default function Settings() {
    const { categories, addCategory, deleteCategory, currency, updateCurrency, reimbursementCategories, addReimbursementCategory, deleteReimbursementCategory, showDecimals, toggleShowDecimals } = useFinance();
    const [newIncomeCategory, setNewIncomeCategory] = useState('');
    const [newExpenseCategory, setNewExpenseCategory] = useState('');
    const [newReimburseCategory, setNewReimburseCategory] = useState('');
    const [newReimburseBudget, setNewReimburseBudget] = useState('');

    const handleAddCategory = (type) => {
        const value = type === 'income' ? newIncomeCategory : newExpenseCategory;
        if (value.trim()) {
            addCategory(type, value.trim());
            if (type === 'income') setNewIncomeCategory('');
            else setNewExpenseCategory('');
        }
    };

    const handleAddReimburseCategory = () => {
        if (newReimburseCategory.trim() && newReimburseBudget) {
            addReimbursementCategory({
                name: newReimburseCategory.trim(),
                budget: parseFloat(newReimburseBudget)
            });
            setNewReimburseCategory('');
            setNewReimburseBudget('');
        }
    };

    return (
        <main className="container">
            <header className={styles.header}>
                <h1>Settings</h1>
            </header>

            <div className={styles.section}>
                <h2>Currency</h2>
                <div className={styles.currencyGrid}>
                    {CURRENCIES.map((c) => (
                        <button
                            key={c.code}
                            className={`${styles.currencyBtn} ${currency === c.code ? styles.activeCurrency : ''}`}
                            onClick={() => updateCurrency(c.code)}
                        >
                            <span className={styles.currencySymbol}>{c.symbol}</span>
                            <span className={styles.currencyCode}>{c.code}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className={styles.section}>
                <h2>Display Preferences</h2>
                <div className={styles.preferenceItem}>
                    <span>Show Decimals (e.g. .00)</span>
                    <button
                        onClick={toggleShowDecimals}
                        className={`${styles.toggleBtn} ${showDecimals ? styles.active : ''}`}
                    >
                        <div className={styles.toggleHandle} />
                    </button>
                </div>
            </div>

            <div className={styles.section}>
                <h2>Reimbursement Categories</h2>
                <div className={styles.addWrapper}>
                    <input
                        type="text"
                        value={newReimburseCategory}
                        onChange={(e) => setNewReimburseCategory(e.target.value)}
                        placeholder="Category Name"
                        className="input"
                        style={{ flex: 2 }}
                    />
                    <input
                        type="number"
                        value={newReimburseBudget}
                        onChange={(e) => setNewReimburseBudget(e.target.value)}
                        placeholder="Budget"
                        className="input"
                        style={{ flex: 1 }}
                    />
                    <button onClick={handleAddReimburseCategory} className="btn btn-primary">Add</button>
                </div>
                <div className={styles.categoryList}>
                    {reimbursementCategories.map(cat => (
                        <div key={cat.id} className={styles.categoryItem}>
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                <span style={{ fontWeight: 500 }}>{cat.name}</span>
                                <span style={{ fontSize: '0.8rem', color: '#888' }}>
                                    Budget: {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(cat.budget)}
                                </span>
                            </div>
                            <button onClick={() => deleteReimbursementCategory(cat.id)} className={styles.deleteBtn}>×</button>
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles.section}>
                <h2>Income Categories</h2>
                <div className={styles.addWrapper}>
                    <input
                        type="text"
                        value={newIncomeCategory}
                        onChange={(e) => setNewIncomeCategory(e.target.value)}
                        placeholder="New category name"
                        className="input"
                    />
                    <button onClick={() => handleAddCategory('income')} className="btn btn-primary">Add</button>
                </div>
                <div className={styles.categoryList}>
                    {categories.income.map(cat => (
                        <div key={cat} className={styles.categoryItem}>
                            <span>{cat}</span>
                            <button onClick={() => deleteCategory('income', cat)} className={styles.deleteBtn}>×</button>
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles.section}>
                <h2>Expense Categories</h2>
                <div className={styles.addWrapper}>
                    <input
                        type="text"
                        value={newExpenseCategory}
                        onChange={(e) => setNewExpenseCategory(e.target.value)}
                        placeholder="New category name"
                        className="input"
                    />
                    <button onClick={() => handleAddCategory('expense')} className="btn btn-primary">Add</button>
                </div>
                <div className={styles.categoryList}>
                    {categories.expense.map(cat => (
                        <div key={cat} className={styles.categoryItem}>
                            <span>{cat}</span>
                            <button onClick={() => deleteCategory('expense', cat)} className={styles.deleteBtn}>×</button>
                        </div>
                    ))}
                </div>
            </div>
        </main >
    );
}
