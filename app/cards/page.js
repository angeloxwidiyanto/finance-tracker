'use client';

import { useState } from 'react';
import { useFinance } from '../../lib/financeContext';
import styles from './page.module.css';

export default function CardsPage() {
    const { creditCards, addCreditCard, deleteCreditCard, currency } = useFinance();
    const [isAdding, setIsAdding] = useState(false);
    const [newCard, setNewCard] = useState({ name: '', limit: '', paymentDate: '', color: '#ef4444' });

    const handleAddCard = (e) => {
        e.preventDefault();
        if (!newCard.name) return;
        addCreditCard(newCard);
        setNewCard({ name: '', limit: '', paymentDate: '', color: '#ef4444' });
        setIsAdding(false);
    };

    return (
        <main className="container">
            <header className={styles.header}>
                <h1>Credit Cards</h1>
                <button
                    className="btn btn-primary"
                    onClick={() => setIsAdding(!isAdding)}
                >
                    {isAdding ? 'Cancel' : '+ Add Card'}
                </button>
            </header>

            {isAdding && (
                <form onSubmit={handleAddCard} className={styles.addForm}>
                    <div className={styles.formGroup}>
                        <label>Card Name</label>
                        <input
                            type="text"
                            placeholder="e.g. Visa Gold"
                            value={newCard.name}
                            onChange={(e) => setNewCard({ ...newCard, name: e.target.value })}
                            className={styles.input}
                            autoFocus
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label>Credit Limit</label>
                        <input
                            type="number"
                            placeholder="0.00"
                            value={newCard.limit}
                            onChange={(e) => setNewCard({ ...newCard, limit: e.target.value })}
                            className={styles.input}
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label>Payment Date (Day of Month)</label>
                        <input
                            type="number"
                            placeholder="e.g. 25"
                            min="1"
                            max="31"
                            value={newCard.paymentDate}
                            onChange={(e) => setNewCard({ ...newCard, paymentDate: e.target.value })}
                            className={styles.input}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginTop: 'auto' }}>Save Card</button>
                </form>
            )}

            <div className={styles.grid}>
                {creditCards.length === 0 ? (
                    <div className={styles.emptyState}>
                        <p>No credit cards added yet.</p>
                    </div>
                ) : (
                    creditCards.map(card => {
                        const limit = parseFloat(card.limit || 0);
                        const balance = parseFloat(card.balance || 0);
                        const utilization = limit > 0 ? (balance / limit) * 100 : 0;

                        return (
                            <div key={card.id} className={styles.card} style={{ borderLeftColor: card.color }}>
                                <div className={styles.cardHeader}>
                                    <div className={styles.cardName}>{card.name}</div>
                                    <button onClick={() => deleteCreditCard(card.id)} className={styles.deleteBtn}>×</button>
                                </div>

                                <div className={styles.cardBalance}>
                                    <div className={styles.label}>Current Balance</div>
                                    <div className={styles.amount}>
                                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(balance)}
                                    </div>
                                </div>

                                <div className={styles.cardLimit}>
                                    <div className={styles.limitInfo}>
                                        <span>Limit: {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(limit)}</span>
                                        <span>{utilization.toFixed(1)}% Used</span>
                                    </div>
                                    <div className={styles.progressBar}>
                                        <div
                                            className={styles.progressFill}
                                            style={{ width: `${Math.min(utilization, 100)}%`, backgroundColor: card.color }}
                                        />
                                    </div>
                                </div>

                                {card.paymentDate && (
                                    <div className={styles.paymentDate}>
                                        Payment Date: <strong>{card.paymentDate}th</strong> of every month
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </main>
    );
}
