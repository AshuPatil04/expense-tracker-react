
import React, { use, useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { transactionService } from '../../services/transactionService';
import { Transaction } from '../../types';

type FormData = {
  amount: number;
  date: string;
  description: string;
  category: 'Income' | 'Expense';
};

const Transactions: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setcurrentPage]=useState(1);
  const [itemsPerPage]= useState(5);
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

  // Filter states
  const [filterCategory, setFilterCategory] = useState<'all' | 'Income' | 'Expense'>('all');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  const { register, handleSubmit, reset, setValue, control } = useForm<FormData>({
    defaultValues: {
      date: new Date().toISOString().slice(0, 10),
      category: 'Income' as const,
      amount: 0,
      description: '',
    },
  });

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await transactionService.getAll();
      setTransactions(data);
      setFilteredTransactions(data);
    } catch (err: any) {
      setError('Failed to load transactions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    let filtered = [...transactions];

    if (filterCategory !== 'all') {
      filtered = filtered.filter(t => t.category === filterCategory);
    }

    if (filterStartDate || filterEndDate) {
      const start = filterStartDate ? new Date(filterStartDate) : new Date(0);
      const end = filterEndDate ? new Date(filterEndDate) : new Date();
      end.setHours(23, 59, 59, 999);

      filtered = filtered.filter(t => {
        const txDate = new Date(t.date);
        return txDate >= start && txDate <= end;
      });
    }

    setFilteredTransactions(filtered);
  }, [transactions, filterCategory, filterStartDate, filterEndDate]);

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (data: FormData) => {
    try {
      if (editingId) {
        await transactionService.update(editingId, data);
        load();
      } else {
        // await transactionService.create(data);
          const newTransaction= await 
    transactionService.create(data);
    setTransactions([newTransaction, ...transactions]);
 setFilteredTransactions([newTransaction,...filteredTransactions]);
   }
      reset();
    setEditingId(null);
//  load();
} catch (err: any) {
      setError('Failed to save transaction');
    }
  };

  const edit = (tx: Transaction) => {
    setEditingId(tx.id!);
    setValue('amount', Number(tx.amount) || 0);
    setValue('date', tx.date.slice(0, 10));
    setValue('description', tx.description);
    setValue('category', tx.category);
  };

  const remove = async (id: string) => {
    if (window.confirm('Delete this transaction?')) {
      try {
        await transactionService.delete(id);
        load();
      } catch (err: any) {
        setError('Failed to delete transaction');
      }
    }
  };

  const clearFilters = () => {
    setFilterCategory('all');
    setFilterStartDate('');
    setFilterEndDate('');
  };

  if (loading) {
    return (
      <div className="page">
        <div className="center">
          <div className="card">
            <div>Loading transactions...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>Transactions</h2>
      <p className="page-sub">Manage all your income and expense entries</p>

      {error && (
        <div className="card">
          <div style={{ color: '#ef4444', padding: '12px' }}>{error}</div>
        </div>
      )}

      {/* SIDE BY SIDE - Add Form + Filters */}
      <div className="forms-grid">
        {/* ADD TRANSACTION FORM */}
        <div className="card">
          <div className="card-header">
            <h3>➕ Add Transaction</h3>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="transaction-form">
            <div className="form-row">
              <div className="input-group">
                <label>Amount</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  {...register('amount', { valueAsNumber: true })}
                />
              </div>
              <div className="input-group">
                <label>Date</label>
                <input type="date" {...register('date')} />
              </div>
              <div className="input-group">
                <label>Description</label>
                <input placeholder="e.g. Salary, Grocery" {...register('description')} />
              </div>
              <div className="input-group">
                <label>Type</label>
                <select {...register('category')}>
                  <option value="Income">Income</option>
                  <option value="Expense">Expense</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn">
                {editingId ? 'Update' : 'Add Transaction'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    reset();
                    setEditingId(null);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* FILTERS */}
        <div className="card">
          <div className="card-header">
            <h3>🔍 Filter Transactions</h3>
          </div>
          <div className="filter-section">
            <div className="filter-row">
              <div className="input-group">
                <label>Category</label>
                <select 
                  value={filterCategory} 
                  onChange={(e) => setFilterCategory(e.target.value as any)}
                  className="filter-select"
                >
                  <option value="all">All Categories</option>
                  <option value="Income">Income Only</option>
                  <option value="Expense">Expense Only</option>
                </select>
              </div>
              <div className="input-group">
                <label>Start Date</label>
                <input 
                  type="date" 
                  value={filterStartDate}
                  onChange={(e) => setFilterStartDate(e.target.value)}
                />
              </div>
              <div className="input-group">
                <label>End Date</label>
                <input 
                  type="date" 
                  value={filterEndDate}
                  onChange={(e) => setFilterEndDate(e.target.value)}
                />
              </div>
              <div className="filter-actions">
                <button className="btn btn-outline" type="button" onClick={clearFilters}>
                  Clear All
                </button>
              </div>
            </div>
            <div className="filter-results">
              Showing {filteredTransactions.length} of {transactions.length} transactions
            </div>
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="card">
        <div className="card-header">
          <h3>All Transactions ({filteredTransactions.length})</h3>
        </div>
        {filteredTransactions.length === 0 ? (
          <div className="center" style={{ padding: '40px 20px' }}>
            <div style={{ color: '#6b7280', textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '12px' }}>📋</div>
              <div style={{ fontSize: '16px', marginBottom: '4px' }}>
                No transactions {filterCategory !== 'all' || filterStartDate || filterEndDate 
                  ? 'match your filters' 
                  : 'yet'
                }
              </div>
              <div style={{ fontSize: '13px' }}>
                {filterCategory !== 'all' || filterStartDate || filterEndDate
                  ? 'Try adjusting your filters or add new transactions'
                  : 'Use the form above to add your first transaction'
                }
              </div>
            </div>
          </div>
        ) : (
      
      //  <div className="transactions-list">
      //       {filteredTransactions.map((t) => (
           <div className="transactions-list">
            {[...filteredTransactions].sort((a,b)=> new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice((currentPage - 1)* itemsPerPage,currentPage * itemsPerPage).map((t) => (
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
                <div className="transaction-amount">
                  ₹{Number.isFinite(t.amount) ? t.amount.toFixed(2) : '0.00'}
                </div>
                <div className="transaction-category">{t.category}</div>
                <div className="transaction-actions">
                  <button
                    className="btn btn-outline"
                    type="button"
                    onClick={() => edit(t)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger"
                    type="button"
                    onClick={() => remove(t.id!)}
                  >
                    Delete
                  </button>
                </div>
                
              </div>
           
            ))}
               <div className='pagination'>
                <button className='btn btn-outline' onClick={()=>setcurrentPage(Math.max(1, currentPage - 1))}>Previous</button>


 <button className='btn btn-outline' onClick={()=>setcurrentPage(Math.min(totalPages,currentPage + 1))}>Next</button>
              </div>
          </div>
       
        )}
      </div>
    </div>
   
  );
};

export default Transactions;
