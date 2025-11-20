'use client';

import { useState } from 'react';
import { useFinance } from '../../lib/financeContext';
import styles from './page.module.css';

export default function SavingsPage() {
    const { transactions, currency, savingGoals, addSavingGoal, deleteSavingGoal } = useFinance();
    const [isAdding, setIsAdding] = useState(false);
    const [newGoal, setNewGoal] = useState({ name: '', targetAmount: '', color: '#3b82f6' });

    const handleAddGoal = (e) => {
        e.preventDefault();
        if (!newGoal.name) return;
        addSavingGoal(newGoal);
        setNewGoal({ name: '', targetAmount: '', color: '#3b82f6' });
        setIsAdding(false);
    };

    const savingsTransactions = transactions.filter(t => t.type === 'saving');
    const totalSavings = savingGoals.reduce((sum, g) => sum + parseFloat(g.currentAmount || 0), 0);

    return (
        <main className="container">
            <header className={styles.header}>
                <h1>Savings & Investment</h1>
            </header>

            <div className={styles.summaryCard}>
                <div className={styles.summaryLabel}>Total Saved</div>
                <div className={styles.summaryAmount}>
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(totalSavings)}
                </div>
            </div>

            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <h2>Instruments</h2>
                    <button
                        className="btn btn-sm"
                        onClick={() => setIsAdding(!isAdding)}
                    >
                        {isAdding ? 'Cancel' : '+ Add Instrument'}
                    </button>
                </div>

                {isAdding && (
                    <form onSubmit={handleAddGoal} className={styles.addForm}>
                        <input
                            type="text"
                            placeholder="Instrument Name (e.g. Stock, Gold)"
                            value={newGoal.name}
                            onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })}
                            className={styles.input}
                            autoFocus
                        />
                        <input
                            type="number"
                            placeholder="Target Amount (Optional)"
                            value={newGoal.targetAmount}
                            onChange={(e) => setNewGoal({ ...newGoal, targetAmount: e.target.value })}
                            className={styles.input}
                        />
                        <button type="submit" className="btn btn-primary">Save</button>
                    </form>
                )}

                <div className={styles.grid}>
                    {savingGoals.map(goal => (
                        <div key={goal.id} className={styles.goalCard} style={{ borderTopColor: goal.color }}>
                            <div className={styles.goalHeader}>
                                <span className={styles.goalName}>{goal.name}</span>
                                <button onClick={() => deleteSavingGoal(goal.id)} className={styles.deleteBtn}>×</button>
                            </div>
                            <div className={styles.goalAmount}>
                                {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(goal.currentAmount || 0)}
                            </div>
                            {goal.targetAmount && (
                                <div className={styles.progressBar}>
                                    <div
                                        className={styles.progressFill}
                                        style={{ width: `${Math.min(((goal.currentAmount || 0) / goal.targetAmount) * 100, 100)}%`, backgroundColor: goal.color }}
                                    />
                                </div>
                            )}
                            {goal.targetAmount && (
                                <div className={styles.goalTarget}>
                                    Target: {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(goal.targetAmount)}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </section>

            <div className={styles.sectionTitle}>Recent Activity</div>
            <div className={styles.list}>
                {savingsTransactions.length === 0 ? (
                    <div className="card">
                        <p>No savings records yet.</p>
                    </div>
                ) : (
                    savingsTransactions.map(t => (
                        <div key={t.id} className={styles.item}>
                            <div className={styles.details}>
                                <div className={styles.category}>{t.category}</div>
                                <div className={styles.desc}>{t.description}</div>
                                <div className={styles.date}>{new Date(t.date).toLocaleDateString()}</div>
                            </div>
                            <div className={styles.amount}>
                                {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(t.amount)}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </main>
    );
}
