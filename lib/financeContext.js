'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const FinanceContext = createContext();

export function FinanceProvider({ children }) {
    const [wallets, setWallets] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [isLoaded, setIsLoaded] = useState(false);
    const [currency, setCurrency] = useState('USD'); // Add currency state
    const [savingGoals, setSavingGoals] = useState([]);
    const [creditCards, setCreditCards] = useState([]);
    const [reimbursementCategories, setReimbursementCategories] = useState([]);

    const [categories, setCategories] = useState({
        income: ['Salary', 'Freelance', 'Gift', 'Other'],
        expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Other']
    });

    // Load data from localStorage on mount
    useEffect(() => {
        const storedWallets = localStorage.getItem('wallets');
        const storedTransactions = localStorage.getItem('transactions');
        const storedCategories = localStorage.getItem('categories');
        const storedCurrency = localStorage.getItem('currency'); // Load currency
        const storedSavingGoals = localStorage.getItem('savingGoals');
        const storedCreditCards = localStorage.getItem('creditCards');

        if (storedWallets) setWallets(JSON.parse(storedWallets));
        if (storedTransactions) setTransactions(JSON.parse(storedTransactions));
        if (storedCategories) setCategories(JSON.parse(storedCategories));
        if (storedCurrency) setCurrency(storedCurrency); // Set currency
        if (storedSavingGoals) setSavingGoals(JSON.parse(storedSavingGoals));
        if (storedCreditCards) setCreditCards(JSON.parse(storedCreditCards));
        const storedReimbursementCategories = localStorage.getItem('reimbursementCategories');
        if (storedReimbursementCategories) setReimbursementCategories(JSON.parse(storedReimbursementCategories));
        setIsLoaded(true);
    }, []);

    // Save data to localStorage whenever it changes
    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem('wallets', JSON.stringify(wallets));
            localStorage.setItem('transactions', JSON.stringify(transactions));
            localStorage.setItem('categories', JSON.stringify(categories));
            localStorage.setItem('currency', currency); // Save currency
            localStorage.setItem('savingGoals', JSON.stringify(savingGoals));
            localStorage.setItem('creditCards', JSON.stringify(creditCards));
            localStorage.setItem('reimbursementCategories', JSON.stringify(reimbursementCategories));
        }
    }, [wallets, transactions, categories, currency, savingGoals, creditCards, reimbursementCategories, isLoaded]); // Add currency, savingGoals, creditCards to dependency array

    const addWallet = (wallet) => {
        setWallets([...wallets, { ...wallet, id: Date.now().toString() }]);
    };

    const deleteWallet = (id) => {
        setWallets(wallets.filter(w => w.id !== id));
    };

    const addSavingGoal = (goal) => {
        setSavingGoals([...savingGoals, { ...goal, id: Date.now().toString(), currentAmount: 0 }]);
    };

    const deleteSavingGoal = (id) => {
        setSavingGoals(savingGoals.filter(g => g.id !== id));
    };

    const addCreditCard = (card) => {
        setCreditCards([...creditCards, { ...card, id: Date.now().toString(), balance: 0 }]);
    };

    const deleteCreditCard = (id) => {
        setCreditCards(creditCards.filter(c => c.id !== id));
    };

    const addTransaction = (transaction) => {
        const newTransaction = { ...transaction, id: Date.now().toString(), date: new Date().toISOString() };

        let updatedTransactions = [newTransaction, ...transactions];

        // Handle linked reimbursement
        if (transaction.isReimbursement && transaction.linkedTransactionId) {
            updatedTransactions = updatedTransactions.map(t => {
                if (t.id === transaction.linkedTransactionId) {
                    const currentPaid = parseFloat(t.paidAmount || 0);
                    const newPaid = currentPaid + parseFloat(transaction.amount);
                    const originalAmount = parseFloat(t.amount);

                    return {
                        ...t,
                        paidAmount: newPaid,
                        reimbursedDate: newPaid >= originalAmount ? new Date().toISOString() : null
                    };
                }
                return t;
            });
        }

        setTransactions(updatedTransactions);

        const amount = parseFloat(transaction.amount);

        if (transaction.type === 'saving') {
            // Deduct from Wallet, Add to Saving Goal
            setWallets(wallets.map(w => {
                if (w.id === transaction.walletId) {
                    return { ...w, balance: parseFloat(w.balance) - amount };
                }
                return w;
            }));
            setSavingGoals(savingGoals.map(g => {
                if (g.id === transaction.savingGoalId) {
                    return { ...g, currentAmount: parseFloat(g.currentAmount) + amount };
                }
                return g;
            }));
        } else if (transaction.type === 'expense') {
            if (transaction.source === 'credit_card') {
                // Add to Credit Card Balance (Debt)
                setCreditCards(creditCards.map(c => {
                    if (c.id === transaction.creditCardId) {
                        return { ...c, balance: parseFloat(c.balance) + amount };
                    }
                    return c;
                }));
            } else {
                // Deduct from Wallet
                setWallets(wallets.map(w => {
                    if (w.id === transaction.walletId) {
                        return { ...w, balance: parseFloat(w.balance) - amount };
                    }
                    return w;
                }));
            }
        } else if (transaction.type === 'income') {
            // Add to Wallet
            setWallets(wallets.map(w => {
                if (w.id === transaction.walletId) {
                    return { ...w, balance: parseFloat(w.balance) + amount };
                }
                return w;
            }));
        }
    };

    const markAsReimbursed = (id, amount) => {
        const transaction = transactions.find(t => t.id === id);
        if (!transaction) return;

        const reimbursementAmount = parseFloat(amount);
        if (isNaN(reimbursementAmount) || reimbursementAmount <= 0) return;

        // 1. Create new Income transaction
        const incomeTransaction = {
            id: Date.now().toString(),
            type: 'income',
            amount: reimbursementAmount.toString(),
            category: 'Reimbursement',
            description: `Reimbursement: ${transaction.description}`,
            walletId: transaction.walletId,
            date: new Date().toISOString(),
            isReimbursement: true,
            linkedTransactionId: id,
            reimbursementCategoryId: transaction.reimbursementCategoryId
        };

        // 2. Update transactions list (add income, update original expense)
        setTransactions(prev => {
            const updatedOriginal = prev.map(t => {
                if (t.id === id) {
                    const currentPaid = parseFloat(t.paidAmount || 0);
                    const newPaid = currentPaid + reimbursementAmount;
                    const totalReimbursable = parseFloat(t.reimbursableAmount || t.amount);

                    return {
                        ...t,
                        paidAmount: newPaid,
                        reimbursedDate: newPaid >= totalReimbursable ? new Date().toISOString() : null
                    };
                }
                return t;
            });
            return [incomeTransaction, ...updatedOriginal];
        });

        // 3. Update wallet balance
        setWallets(prev => prev.map(w => {
            if (w.id === transaction.walletId) {
                return {
                    ...w,
                    balance: parseFloat(w.balance) + reimbursementAmount
                };
            }
            return w;
        }));
    };

    const addCategory = (type, name) => {
        if (!categories[type].includes(name)) {
            setCategories({
                ...categories,
                [type]: [...categories[type], name]
            });
        }
    };

    const deleteCategory = (type, name) => {
        setCategories({
            ...categories,
            [type]: categories[type].filter(c => c !== name)
        });
    };

    const updateCurrency = (newCurrency) => { // Add updateCurrency function
        setCurrency(newCurrency);
    };

    const addReimbursementCategory = (category) => {
        setReimbursementCategories([...reimbursementCategories, { ...category, id: Date.now().toString() }]);
    };

    const deleteReimbursementCategory = (id) => {
        setReimbursementCategories(reimbursementCategories.filter(c => c.id !== id));
    };

    return (
        <FinanceContext.Provider value={{
            wallets,
            transactions,
            categories,
            currency, // Expose currency
            savingGoals,
            creditCards,
            addWallet,
            deleteWallet,
            addTransaction,
            markAsReimbursed,
            addSavingGoal,
            deleteSavingGoal,
            addCreditCard,
            deleteCreditCard,
            addCategory,
            deleteCategory,
            deleteCategory,
            updateCurrency, // Expose updateCurrency
            reimbursementCategories,
            addReimbursementCategory,
            deleteReimbursementCategory,
            isLoaded
        }}>
            {children}
        </FinanceContext.Provider>
    );
}

export function useFinance() {
    return useContext(FinanceContext);
}
