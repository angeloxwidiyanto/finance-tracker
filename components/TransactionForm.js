'use client';

import { useState } from 'react';
import { useFinance } from '@/lib/financeContext';
import styles from './TransactionForm.module.css';

export default function TransactionForm({ onClose }) {
    const { addTransaction, wallets, categories, savingGoals, creditCards, reimbursementCategories, transactions } = useFinance();
    const [formData, setFormData] = useState({
        type: 'expense',
        amount: '',
        category: '',
        walletId: wallets[0]?.id || '',
        creditCardId: creditCards[0]?.id || '',
        savingGoalId: savingGoals[0]?.id || '',
        source: 'wallet', // 'wallet' or 'credit_card'
        description: '',
        isReimbursable: false,
        isReimbursement: false,
        reimbursementCategoryId: '',
        linkedTransactionId: '',
        isSaving: false,
        isRecurring: false,
        recurringFrequency: 'monthly',
        reimbursableAmount: ''
    });

    // Filter pending reimbursements
    const pendingReimbursements = transactions.filter(t =>
        t.isReimbursable && !t.reimbursedDate
    );

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.amount) return;

        // Validation
        if (formData.type === 'expense') {
            if (formData.source === 'wallet' && !formData.walletId) return;
            if (formData.source === 'credit_card' && !formData.creditCardId) return;
        } else if (formData.type === 'saving') {
            if (!formData.walletId || !formData.savingGoalId) return;
        } else {
            if (!formData.walletId) return;
        }

        // Auto-categorization
        const transactionData = { ...formData };
        if (formData.type === 'saving') {
            transactionData.category = 'Savings';
        } else if (formData.type === 'income' && formData.isReimbursement) {
            transactionData.category = 'Reimbursement';
        }

        // Set reimbursable amount to full amount if not specified
        if (transactionData.isReimbursable && !transactionData.reimbursableAmount) {
            transactionData.reimbursableAmount = transactionData.amount;
        }

        addTransaction(transactionData);
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.typeToggle}>
                <button
                    type="button"
                    className={`${styles.typeBtn} ${formData.type === 'expense' ? styles.activeExpense : ''}`}
                    onClick={() => setFormData({ ...formData, type: 'expense' })}
                >
                    Expense
                </button>
                <button
                    type="button"
                    className={`${styles.typeBtn} ${formData.type === 'income' ? styles.activeIncome : ''}`}
                    onClick={() => setFormData({ ...formData, type: 'income' })}
                >
                    Income
                </button>
                <button
                    type="button"
                    className={`${styles.typeBtn} ${formData.type === 'saving' ? styles.activeSaving : ''}`}
                    onClick={() => setFormData({ ...formData, type: 'saving' })}
                >
                    Saving
                </button>
            </div>

            <div className={styles.amountGroup}>
                <label className={styles.amountLabel}>Amount</label>
                <div className={styles.amountInputWrapper}>
                    {/* <span className={styles.currencyPrefix}>$</span> */}
                    <input
                        type="number"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        placeholder="0.00"
                        className={styles.amountInput}
                        autoFocus
                    />
                </div>
            </div>

            {formData.type === 'expense' && (
                <div className={styles.formGroup}>
                    <label>Source</label>
                    <div className={styles.sourceToggle}>
                        <button
                            type="button"
                            className={`${styles.sourceBtn} ${formData.source === 'wallet' ? styles.activeSource : ''}`}
                            onClick={() => setFormData({ ...formData, source: 'wallet' })}
                        >
                            Wallet
                        </button>
                        <button
                            type="button"
                            className={`${styles.sourceBtn} ${formData.source === 'credit_card' ? styles.activeSource : ''}`}
                            onClick={() => setFormData({ ...formData, source: 'credit_card' })}
                        >
                            Credit Card
                        </button>
                    </div>
                </div>
            )}

            {(formData.type === 'income' || (formData.type === 'expense' && formData.source === 'wallet') || formData.type === 'saving') && (
                <div className={styles.formGroup}>
                    <label>{formData.type === 'saving' ? 'From Wallet' : 'Wallet'}</label>
                    <select
                        value={formData.walletId}
                        onChange={(e) => setFormData({ ...formData, walletId: e.target.value })}
                        className={styles.select}
                    >
                        {wallets.map(w => (
                            <option key={w.id} value={w.id}>{w.name} (${w.balance})</option>
                        ))}
                    </select>
                </div>
            )}

            {formData.type === 'expense' && formData.source === 'credit_card' && (
                <div className={styles.formGroup}>
                    <label>Credit Card</label>
                    <select
                        value={formData.creditCardId}
                        onChange={(e) => setFormData({ ...formData, creditCardId: e.target.value })}
                        className={styles.select}
                    >
                        {creditCards.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </div>
            )}

            {formData.type === 'saving' && (
                <div className={styles.formGroup}>
                    <label>To Saving Goal</label>
                    <select
                        value={formData.savingGoalId}
                        onChange={(e) => setFormData({ ...formData, savingGoalId: e.target.value })}
                        className={styles.select}
                    >
                        {savingGoals.map(g => (
                            <option key={g.id} value={g.id}>{g.name}</option>
                        ))}
                    </select>
                </div>
            )}

            {formData.type !== 'saving' && (
                <div className={styles.formGroup}>
                    <label>Category</label>
                    <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className={styles.select}
                    >
                        <option value="">Select Category</option>
                        {categories[formData.type === 'income' ? 'income' : 'expense'].map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>
            )}

            <div className={styles.formGroup}>
                <label>Description</label>
                <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="What was this for?"
                    className={styles.input}
                />
            </div>

            {formData.type === 'expense' && (
                <>
                    <label className={styles.checkboxGroup}>
                        <input
                            type="checkbox"
                            checked={formData.isReimbursable}
                            onChange={(e) => setFormData({ ...formData, isReimbursable: e.target.checked })}
                        />
                        <span>Mark as Reimbursable</span>
                    </label>
                    {formData.isReimbursable && (
                        <>
                            <div className={styles.formGroup}>
                                <label>Reimbursement Category</label>
                                <select
                                    value={formData.reimbursementCategoryId || ''}
                                    onChange={(e) => setFormData({ ...formData, reimbursementCategoryId: e.target.value })}
                                    className={styles.select}
                                    required
                                >
                                    <option value="">Select Category</option>
                                    {reimbursementCategories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className={styles.formGroup}>
                                <label>Reimbursable Amount</label>
                                <input
                                    type="number"
                                    value={formData.reimbursableAmount || ''}
                                    onChange={(e) => setFormData({ ...formData, reimbursableAmount: e.target.value })}
                                    placeholder={`Max: ${formData.amount || 0}`}
                                    className={styles.input}
                                />
                                <small style={{ color: '#888' }}>Leave empty for full amount</small>
                            </div>
                        </>
                    )}
                    <label className={styles.checkboxGroup}>
                        <input
                            type="checkbox"
                            checked={formData.isSaving}
                            onChange={(e) => setFormData({ ...formData, isSaving: e.target.checked })}
                        />
                        <span>This is Saving/Investment</span>
                    </label>
                </>
            )}

            {formData.type === 'expense' && formData.source === 'credit_card' && (
                <>
                    <label className={styles.checkboxGroup}>
                        <input
                            type="checkbox"
                            checked={formData.isRecurring}
                            onChange={(e) => setFormData({ ...formData, isRecurring: e.target.checked })}
                        />
                        <span>Recurring Payment</span>
                    </label>
                    {formData.isRecurring && (
                        <div className={styles.formGroup}>
                            <label>Frequency</label>
                            <select
                                value={formData.recurringFrequency}
                                onChange={(e) => setFormData({ ...formData, recurringFrequency: e.target.value })}
                                className={styles.select}
                            >
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                                <option value="yearly">Yearly</option>
                            </select>
                        </div>
                    )}
                </>
            )}

            {formData.type === 'income' && (
                <label className={styles.checkboxGroup}>
                    <input
                        type="checkbox"
                        checked={formData.isReimbursement}
                        onChange={(e) => setFormData({ ...formData, isReimbursement: e.target.checked })}
                    />
                    <span>This is a reimbursement</span>
                </label>
            )}

            {formData.type === 'income' && formData.isReimbursement && (
                <div className={styles.formGroup} style={{ marginTop: '1rem' }}>
                    <label>Link to Expense (Optional)</label>
                    <select
                        value={formData.linkedTransactionId}
                        onChange={(e) => setFormData({ ...formData, linkedTransactionId: e.target.value })}
                        className={styles.select}
                    >
                        <option value="">Select Expense to Reimburse</option>
                        {pendingReimbursements.map(t => {
                            const paid = parseFloat(t.paidAmount || 0);
                            const remaining = parseFloat(t.amount) - paid;
                            return (
                                <option key={t.id} value={t.id}>
                                    {new Date(t.date).toLocaleDateString()} - {t.description} (${remaining.toFixed(2)} left)
                                </option>
                            );
                        })}
                    </select>
                </div>
            )}

            <div className={styles.actions}>
                <button type="button" onClick={onClose} className={styles.cancelBtn}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save</button>
            </div>
        </form>
    );
}
