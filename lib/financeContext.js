'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

const FinanceContext = createContext();

export function FinanceProvider({ children }) {
    const [wallets, setWallets] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [isLoaded, setIsLoaded] = useState(false);
    const [currency, setCurrency] = useState('USD');
    const [savingGoals, setSavingGoals] = useState([]);
    const [creditCards, setCreditCards] = useState([]);
    const [reimbursementCategories, setReimbursementCategories] = useState([]);
    const [user, setUser] = useState(null);
    const [showDecimals, setShowDecimals] = useState(true);

    const [categories, setCategories] = useState({
        income: ['Salary', 'Freelance', 'Gift', 'Other'],
        expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Other']
    });

    const supabase = createClient();

    // Initialize and fetch data
    useEffect(() => {
        const initialize = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);

            // Load currency from local storage as a preference, or default
            const storedCurrency = localStorage.getItem('currency');
            if (storedCurrency) setCurrency(storedCurrency);

            // Load showDecimals preference
            const storedShowDecimals = localStorage.getItem('showDecimals');
            if (storedShowDecimals !== null) {
                setShowDecimals(JSON.parse(storedShowDecimals));
            }

            if (user) {
                await fetchData(user.id);
            } else {
                setIsLoaded(true);
            }
        };

        initialize();
    }, []);

    const fetchData = async (userId) => {
        try {
            const [
                { data: walletsData },
                { data: transactionsData },
                { data: categoriesData },
                { data: goalsData },
                { data: cardsData }
            ] = await Promise.all([
                supabase.from('wallets').select('*').order('created_at', { ascending: true }),
                supabase.from('transactions').select('*').order('date', { ascending: false }),
                supabase.from('categories').select('*'),
                supabase.from('saving_goals').select('*'),
                supabase.from('credit_cards').select('*')
            ]);

            if (walletsData) setWallets(walletsData);
            if (transactionsData) setTransactions(transactionsData);
            if (goalsData) setSavingGoals(goalsData);
            if (cardsData) setCreditCards(cardsData);

            if (categoriesData) {
                const newCategories = {
                    income: ['Salary', 'Freelance', 'Gift', 'Other'],
                    expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Other']
                };
                categoriesData.forEach(cat => {
                    if (newCategories[cat.type] && !newCategories[cat.type].includes(cat.name)) {
                        newCategories[cat.type].push(cat.name);
                    }
                });
                setCategories(newCategories);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setIsLoaded(true);
        }
    };

    const addWallet = async (wallet) => {
        if (!user) return;
        const { data, error } = await supabase.from('wallets').insert({
            ...wallet,
            user_id: user.id
        }).select().single();

        if (data) {
            setWallets([...wallets, data]);
        } else if (error) {
            console.error('Error adding wallet:', error);
        }
    };

    const deleteWallet = async (id) => {
        if (!user) return;
        const { error } = await supabase.from('wallets').delete().eq('id', id);
        if (!error) {
            setWallets(wallets.filter(w => w.id !== id));
        } else {
            console.error('Error deleting wallet:', error);
        }
    };

    const addSavingGoal = async (goal) => {
        if (!user) return;
        const { data, error } = await supabase.from('saving_goals').insert({
            ...goal,
            user_id: user.id,
            current_amount: 0
        }).select().single();

        if (data) {
            setSavingGoals([...savingGoals, data]);
        } else if (error) {
            console.error('Error adding saving goal:', error);
        }
    };

    const deleteSavingGoal = async (id) => {
        if (!user) return;
        const { error } = await supabase.from('saving_goals').delete().eq('id', id);
        if (!error) {
            setSavingGoals(savingGoals.filter(g => g.id !== id));
        } else {
            console.error('Error deleting saving goal:', error);
        }
    };

    const addCreditCard = async (card) => {
        if (!user) return;
        const { data, error } = await supabase.from('credit_cards').insert({
            ...card,
            user_id: user.id,
            balance: 0
        }).select().single();

        if (data) {
            setCreditCards([...creditCards, data]);
        } else if (error) {
            console.error('Error adding credit card:', error);
        }
    };

    const deleteCreditCard = async (id) => {
        if (!user) return;
        const { error } = await supabase.from('credit_cards').delete().eq('id', id);
        if (!error) {
            setCreditCards(creditCards.filter(c => c.id !== id));
        } else {
            console.error('Error deleting credit card:', error);
        }
    };

    const addTransaction = async (transaction) => {
        if (!user) return;

        // 1. Insert Transaction
        const { data: newTransaction, error: txError } = await supabase.from('transactions').insert({
            ...transaction,
            user_id: user.id,
            date: new Date().toISOString()
        }).select().single();

        if (txError || !newTransaction) {
            console.error('Error adding transaction:', txError);
            return;
        }

        // 2. Update Local State for Transactions
        setTransactions([newTransaction, ...transactions]);

        // 3. Handle Side Effects (Balances)
        const amount = parseFloat(transaction.amount);

        if (transaction.type === 'saving') {
            // Deduct from Wallet
            const wallet = wallets.find(w => w.id === transaction.walletId);
            if (wallet) {
                const newBalance = parseFloat(wallet.balance) - amount;
                await supabase.from('wallets').update({ balance: newBalance }).eq('id', wallet.id);
                setWallets(wallets.map(w => w.id === wallet.id ? { ...w, balance: newBalance } : w));
            }

            // Add to Saving Goal
            const goal = savingGoals.find(g => g.id === transaction.savingGoalId);
            if (goal) {
                const newAmount = parseFloat(goal.current_amount || 0) + amount;
                await supabase.from('saving_goals').update({ current_amount: newAmount }).eq('id', goal.id);
                setSavingGoals(savingGoals.map(g => g.id === goal.id ? { ...g, current_amount: newAmount } : g));
            }

        } else if (transaction.type === 'expense') {
            if (transaction.source === 'credit_card') {
                // Add to Credit Card Balance (Debt)
                const card = creditCards.find(c => c.id === transaction.creditCardId);
                if (card) {
                    const newBalance = parseFloat(card.balance || 0) + amount;
                    await supabase.from('credit_cards').update({ balance: newBalance }).eq('id', card.id);
                    setCreditCards(creditCards.map(c => c.id === card.id ? { ...c, balance: newBalance } : c));
                }
            } else {
                // Deduct from Wallet
                const wallet = wallets.find(w => w.id === transaction.walletId);
                if (wallet) {
                    const newBalance = parseFloat(wallet.balance) - amount;
                    await supabase.from('wallets').update({ balance: newBalance }).eq('id', wallet.id);
                    setWallets(wallets.map(w => w.id === wallet.id ? { ...w, balance: newBalance } : w));
                }
            }
        } else if (transaction.type === 'income') {
            // Add to Wallet
            const wallet = wallets.find(w => w.id === transaction.walletId);
            if (wallet) {
                const newBalance = parseFloat(wallet.balance) + amount;
                await supabase.from('wallets').update({ balance: newBalance }).eq('id', wallet.id);
                setWallets(wallets.map(w => w.id === wallet.id ? { ...w, balance: newBalance } : w));
            }
        }
    };

    const markAsReimbursed = async (id, amount) => {
        // Note: This is a complex operation. For now, we'll implement the basic logic.
        // In a real app, this should probably be a database function or a transaction.
        if (!user) return;

        const transaction = transactions.find(t => t.id === id);
        if (!transaction) return;

        const reimbursementAmount = parseFloat(amount);
        if (isNaN(reimbursementAmount) || reimbursementAmount <= 0) return;

        // 1. Create Income Transaction
        const { data: incomeTx, error: incomeError } = await supabase.from('transactions').insert({
            type: 'income',
            amount: reimbursementAmount,
            category: 'Reimbursement',
            description: `Reimbursement: ${transaction.description}`,
            wallet_id: transaction.wallet_id, // Note: snake_case from DB
            user_id: user.id,
            date: new Date().toISOString(),
            // isReimbursement: true, // These fields might need schema updates if we want to track them in DB
            // linkedTransactionId: id
        }).select().single();

        if (incomeError) {
            console.error('Error creating reimbursement transaction:', incomeError);
            return;
        }

        // 2. Update Wallet Balance
        const wallet = wallets.find(w => w.id === transaction.wallet_id);
        if (wallet) {
            const newBalance = parseFloat(wallet.balance) + reimbursementAmount;
            await supabase.from('wallets').update({ balance: newBalance }).eq('id', wallet.id);
            setWallets(wallets.map(w => w.id === wallet.id ? { ...w, balance: newBalance } : w));
        }

        // 3. Update local transactions list
        setTransactions([incomeTx, ...transactions]);
    };

    const addCategory = async (type, name) => {
        if (!user) return;
        if (categories[type].includes(name)) return;

        const { data, error } = await supabase.from('categories').insert({
            user_id: user.id,
            name,
            type
        }).select().single();

        if (!error) {
            setCategories({
                ...categories,
                [type]: [...categories[type], name]
            });
        } else {
            console.error('Error adding category:', error);
        }
    };

    const deleteCategory = async (type, name) => {
        if (!user) return;

        const { error } = await supabase.from('categories').delete()
            .eq('user_id', user.id)
            .eq('type', type)
            .eq('name', name);

        if (!error) {
            setCategories({
                ...categories,
                [type]: categories[type].filter(c => c !== name)
            });
        } else {
            console.error('Error deleting category:', error);
        }
    };

    const updateCurrency = (newCurrency) => {
        setCurrency(newCurrency);
        localStorage.setItem('currency', newCurrency);
    };

    const toggleShowDecimals = () => {
        setShowDecimals(prev => {
            const newValue = !prev;
            localStorage.setItem('showDecimals', JSON.stringify(newValue));
            return newValue;
        });
    };

    const formatMoney = (amount) => {
        const options = {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: showDecimals ? 2 : 0,
            maximumFractionDigits: showDecimals ? 2 : 0,
        };
        return new Intl.NumberFormat('en-US', options).format(amount);
    };

    // Reimbursement categories - keeping local for now as it wasn't in the main schema request, 
    // or we can add a table. For now, let's keep it in state/localstorage or just state.
    // The prompt focused on "wallet and everything not update to DB".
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
            currency,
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
            updateCurrency,
            showDecimals,
            toggleShowDecimals,
            formatMoney,
            reimbursementCategories,
            addReimbursementCategory,
            deleteReimbursementCategory,
            isLoaded,
            user
        }}>
            {children}
        </FinanceContext.Provider>
    );
}

export function useFinance() {
    return useContext(FinanceContext);
}
