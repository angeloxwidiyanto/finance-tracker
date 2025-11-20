'use client';

import { useState, useMemo } from 'react';
import { useFinance } from '../../lib/financeContext';
import styles from './page.module.css';

export default function AnalysisPage() {
    const { transactions, currency } = useFinance();
    const [simulator, setSimulator] = useState({
        monthlySaving: 500,
        interestRate: 7,
        years: 10
    });

    // Spending Breakdown
    const spendingData = useMemo(() => {
        const expenses = transactions.filter(t => t.type === 'expense');
        const totalExpense = expenses.reduce((sum, t) => sum + parseFloat(t.amount), 0);

        const byCategory = expenses.reduce((acc, t) => {
            acc[t.category] = (acc[t.category] || 0) + parseFloat(t.amount);
            return acc;
        }, {});

        return Object.entries(byCategory)
            .map(([category, amount]) => ({
                category,
                amount,
                percentage: totalExpense ? (amount / totalExpense) * 100 : 0
            }))
            .sort((a, b) => b.amount - a.amount);
    }, [transactions]);

    // Wealth Simulator
    const simulationData = useMemo(() => {
        const data = [];
        let currentAmount = 0;
        const monthlyRate = simulator.interestRate / 100 / 12;
        const months = simulator.years * 12;

        for (let i = 1; i <= months; i++) {
            currentAmount = (currentAmount + parseFloat(simulator.monthlySaving)) * (1 + monthlyRate);
            if (i % 12 === 0) {
                data.push({ year: i / 12, amount: currentAmount });
            }
        }
        return data;
    }, [simulator]);

    const maxSimulationAmount = simulationData.length > 0 ? simulationData[simulationData.length - 1].amount : 0;

    return (
        <main className="container">
            <header className={styles.header}>
                <h1>Financial Analysis</h1>
            </header>

            <section className={styles.section}>
                <h2>Spending Breakdown</h2>
                <div className={styles.breakdownList}>
                    {spendingData.map(item => (
                        <div key={item.category} className={styles.breakdownItem}>
                            <div className={styles.breakdownHeader}>
                                <span>{item.category}</span>
                                <span>{item.percentage.toFixed(1)}%</span>
                            </div>
                            <div className={styles.progressBar}>
                                <div
                                    className={styles.progressFill}
                                    style={{ width: `${item.percentage}%` }}
                                />
                            </div>
                            <div className={styles.breakdownAmount}>
                                {new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(item.amount)}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <h2>Future Wealth Simulator</h2>
                <div className={styles.simulatorControls}>
                    <div className={styles.controlGroup}>
                        <label>Monthly Saving</label>
                        <input
                            type="number"
                            value={simulator.monthlySaving}
                            onChange={(e) => setSimulator({ ...simulator, monthlySaving: e.target.value })}
                        />
                    </div>
                    <div className={styles.controlGroup}>
                        <label>Interest Rate (%)</label>
                        <input
                            type="number"
                            value={simulator.interestRate}
                            onChange={(e) => setSimulator({ ...simulator, interestRate: e.target.value })}
                        />
                    </div>
                    <div className={styles.controlGroup}>
                        <label>Years</label>
                        <input
                            type="number"
                            value={simulator.years}
                            onChange={(e) => setSimulator({ ...simulator, years: e.target.value })}
                        />
                    </div>
                </div>

                <div className={styles.chartContainer}>
                    {simulationData.map((point) => (
                        <div
                            key={point.year}
                            className={styles.bar}
                            style={{ height: `${(point.amount / maxSimulationAmount) * 100}%` }}
                            title={`Year ${point.year}: ${new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(point.amount)}`}
                        >
                            <span className={styles.barLabel}>{point.year}y</span>
                        </div>
                    ))}
                </div>
                <div className={styles.projectionResult}>
                    Projected Wealth: <span>{new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(maxSimulationAmount)}</span>
                </div>
            </section>
        </main>
    );
}
