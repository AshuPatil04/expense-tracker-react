import React, { useEffect, useState } from 'react';
import { transactionService } from '../../services/transactionService';
import { Transaction } from '../../types';

const Dashboard: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [income, setIncome] = useState<number>(0);
  const [expense, setExpense] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await transactionService.getAll();
        setTransactions(data);

        const inc = data
          .filter((t) => t.category === 'Income')
          .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
        
        const exp = data
          .filter((t) => t.category === 'Expense')
          .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

        setIncome(inc);
        setExpense(exp);
      } catch (err: any) {
        setError('Failed to load transactions');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const balance = income - expense;

  if (loading) {
    return (
      <div className="page">
        <div className="center">
          <div className="card">
            <div>Loading dashboard...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>Dashboard</h2>
      <p className="page-sub">Overview of your income, expenses and balance</p>

      {error && (
        <div className="card">
          <div style={{ color: '#ef4444', padding: '12px' }}>{error}</div>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid-3">
        <div className="card metric-card primary">
          <div className="metric-label">Total Balance</div>
          <div className="metric-value">
            ₹{Number.isFinite(balance) ? balance.toFixed(2) : '0.00'}
          </div>
          <div className="metric-footer">Current balance</div>
        </div>

        <div className="card metric-card">
          <div className="metric-label">Total Income</div>
          <div className="metric-value">
            ₹{Number.isFinite(income) ? income.toFixed(2) : '0.00'}
          </div>
          <div className="metric-footer">All time</div>
        </div>

        <div className="card metric-card">
          <div className="metric-label">Total Expenses</div>
          <div className="metric-value">
            ₹{Number.isFinite(expense) ? expense.toFixed(2) : '0.00'}
          </div>
          <div className="metric-footer">All time</div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <h3>Recent Transactions</h3>
        {transactions.length === 0 ? (
          <div className="center" style={{ padding: '40px 20px' }}>
            <div style={{ color: '#6b7280', textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>📊</div>
              <div style={{ fontSize: '16px', marginBottom: '4px' }}>
                No transactions yet
              </div>
              <div style={{ fontSize: '13px' }}>
                Add your first transaction from the Transactions page
              </div>
            </div>
          </div>
        ) : (
          <div className="transactions-list">
            {transactions.slice(-5).map((t) => (
              <div
                key={t.id}
                className={`transaction-row ${
                  t.category === 'Income' ? 'income' : 'expense'
                }`}
              >
                <div className="transaction-desc">
                  <div className="transaction-title">{t.description}</div>
                  <div className="transaction-date">
                    {new Date(t.date).toLocaleDateString()}
                  </div>
                </div>
                <div></div>
                <div className="transaction-amount">
                  ₹{Number.isFinite(t.amount) ? t.amount.toFixed(2) : '0.00'}
                </div>
                <div className="transaction-category">
                  {t.category}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid-3">
        <div className="card">
          <div className="metric-label">Transaction Count</div>
          <div className="metric-value">{transactions.length}</div>
          <div className="metric-footer">Total entries</div>
        </div>
        <div className="card">
          <div className="metric-label">Income Items</div>
          <div className="metric-value">
            {transactions.filter((t) => t.category === 'Income').length}
          </div>
          <div className="metric-footer">Income records</div>
        </div>
        <div className="card">
          <div className="metric-label">Expense Items</div>
          <div className="metric-value">
            {transactions.filter((t) => t.category === 'Expense').length}
          </div>
          <div className="metric-footer">Expense records</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
