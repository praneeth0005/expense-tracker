import React, { useState, useEffect, useMemo, useRef } from 'react';
import { PlusCircle, Filter, BarChart2, Trash2, X } from 'lucide-react';

// Mock Data - Replace with API calls in a real application
const initialExpenses = [
    { id: 1, title: 'Groceries', amount: 75.50, category: 'Food', date: '2024-07-15' },
    { id: 2, title: 'Gasoline', amount: 50.00, category: 'Transport', date: '2024-07-14' },
    { id: 3, title: 'Movie Tickets', amount: 30.00, category: 'Entertainment', date: '2024-07-13' },
    { id: 4, title: 'Electric Bill', amount: 120.25, category: 'Utilities', date: '2024-06-25' },
    { id: 5, title: 'Dinner Out', amount: 65.00, category: 'Food', date: '2024-06-22' },
    { id: 6, title: 'Internet Bill', amount: 60.00, category: 'Utilities', date: '2024-07-01' },
    { id: 7, title: 'New T-shirt', amount: 25.00, category: 'Shopping', date: '2024-07-10' },
    { id: 8, title: 'Coffee', amount: 4.75, category: 'Food', date: '2024-07-15' },
];

const categories = ['Food', 'Transport', 'Entertainment', 'Utilities', 'Shopping', 'Health', 'Other'];

// Helper Components

// A reusable, styled input component
const Input = ({ id, label, ...props }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <input
            id={id}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
            {...props}
        />
    </div>
);

// A reusable, styled select component
const Select = ({ id, label, children, ...props }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
        <select
            id={id}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition duration-200"
            {...props}
        >
            {children}
        </select>
    </div>
);

// A reusable, styled button component
const Button = ({ children, onClick, className = '', ...props }) => (
    <button
        onClick={onClick}
        className={`w-full flex items-center justify-center bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition duration-200 ${className}`}
        {...props}
    >
        {children}
    </button>
);


// Chart Component using Chart.js
const ExpenseChart = ({ expenses }) => {
    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    const chartData = useMemo(() => {
        const monthlyTotals = {};
        expenses.forEach(expense => {
            const month = new Date(expense.date).toLocaleString('default', { month: 'short', year: 'numeric' });
            if (!monthlyTotals[month]) {
                monthlyTotals[month] = 0;
            }
            monthlyTotals[month] += expense.amount;
        });

        const sortedMonths = Object.keys(monthlyTotals).sort((a, b) => new Date(a) - new Date(b));
        const labels = sortedMonths;
        const data = sortedMonths.map(month => monthlyTotals[month]);
        
        return { labels, data };
    }, [expenses]);
    
    useEffect(() => {
        if (!window.Chart) return;
        if (chartInstance.current) {
            chartInstance.current.destroy();
        }
        if (chartRef.current) {
            const ctx = chartRef.current.getContext('2d');
            chartInstance.current = new window.Chart(ctx, {
                type: 'bar',
                data: {
                    labels: chartData.labels,
                    datasets: [{
                        label: 'Monthly Spend',
                        data: chartData.data,
                        backgroundColor: 'rgba(99, 102, 241, 0.6)',
                        borderColor: 'rgba(99, 102, 241, 1)',
                        borderWidth: 1,
                        borderRadius: 4,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { 
                                color: '#9CA3AF',
                                callback: (value) => `$${value.toFixed(2)}`
                            },
                            grid: { color: 'rgba(255, 255, 255, 0.1)' }
                        },
                        x: {
                            ticks: { color: '#9CA3AF' },
                            grid: { display: false }
                        }
                    },
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            backgroundColor: '#1F2937',
                            titleFont: { size: 14 },
                            bodyFont: { size: 12 },
                            callbacks: {
                                label: (context) => `$${context.raw.toFixed(2)}`
                            }
                        }
                    }
                }
            });
        }
        
        return () => {
            if(chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, [chartData]);

    return (
        <div className="bg-gray-800 p-4 sm:p-6 rounded-xl shadow-lg">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center">
                <BarChart2 className="mr-2 h-6 w-6 text-indigo-400" />
                Monthly Spend
            </h2>
            <div className="h-64">
                 {expenses.length > 0 ? (
                    <canvas ref={chartRef}></canvas>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        No data to display. Add an expense to get started.
                    </div>
                )}
            </div>
        </div>
    );
};


// Main App Component
export default function App() {
    const [expenses, setExpenses] = useState(initialExpenses);
    const [filteredExpenses, setFilteredExpenses] = useState(initialExpenses);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filters, setFilters] = useState({ category: 'all', month: 'all' });

    useEffect(() => {
        let result = expenses;
        if (filters.category !== 'all') {
            result = result.filter(e => e.category === filters.category);
        }
        if (filters.month !== 'all') {
            result = result.filter(e => {
                const expenseMonth = new Date(e.date).toISOString().slice(0, 7);
                return expenseMonth === filters.month;
            });
        }
        setFilteredExpenses(result.sort((a, b) => new Date(b.date) - new Date(a.date)));
    }, [filters, expenses]);

    const handleAddExpense = (expense) => {
        setExpenses([...expenses, { ...expense, id: Date.now() }]);
        setIsModalOpen(false);
    };
    
    const handleDeleteExpense = (id) => {
        setExpenses(expenses.filter(expense => expense.id !== id));
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const totalExpenses = useMemo(() => {
        return filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);
    }, [filteredExpenses]);

    const uniqueMonths = useMemo(() => {
        const months = new Set(expenses.map(e => e.date.slice(0, 7)));
        return Array.from(months).sort().reverse();
    }, [expenses]);


    // Expense Form Modal
    const ExpenseFormModal = () => {
        const [title, setTitle] = useState('');
        const [amount, setAmount] = useState('');
        const [category, setCategory] = useState(categories[0]);
        const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

        const handleSubmit = (e) => {
            e.preventDefault();
            if (!title || !amount || !date) {
                alert("Please fill all fields.");
                return;
            }
            handleAddExpense({ title, amount: parseFloat(amount), category, date });
        };

        if (!isModalOpen) return null;

        return (
            <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
                <div className="bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-md relative animate-fade-in-up">
                    <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                    <h2 className="text-2xl font-bold text-white mb-4">Add New Expense</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <Input id="title" label="Expense Title" type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Coffee" required />
                        <Input id="amount" label="Amount ($)" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" step="0.01" min="0" required />
                        <Select id="category" label="Category" value={category} onChange={e => setCategory(e.target.value)}>
                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </Select>
                        <Input id="date" label="Date" type="date" value={date} onChange={e => setDate(e.target.value)} required />
                        <Button type="submit">
                            <PlusCircle className="mr-2" size={20} /> Add Expense
                        </Button>
                    </form>
                </div>
            </div>
        );
    };


    return (
        <div className="bg-gray-900 text-white min-h-screen font-sans">
            <style>{`
              @keyframes fade-in-up {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
              }
              .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
            `}</style>
            
            <ExpenseFormModal />
            
            <header className="bg-gray-800/50 backdrop-blur-sm shadow-lg p-4 sticky top-0 z-10">
                <div className="container mx-auto flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-indigo-400 tracking-wider">Xpense</h1>
                     <Button onClick={() => setIsModalOpen(true)} className="w-auto px-4 py-2 sm:hidden">
                        <PlusCircle size={20} />
                    </Button>
                    <Button onClick={() => setIsModalOpen(true)} className="w-auto px-4 py-2 hidden sm:flex">
                        <PlusCircle className="mr-2" size={20} /> Add Expense
                    </Button>
                </div>
            </header>

            <main className="container mx-auto p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column: Filters and Summary */}
                    <div className="lg-col-span-1 space-y-6">
                        <div className="bg-gray-800 p-4 sm:p-6 rounded-xl shadow-lg">
                            <h2 className="text-xl font-bold text-white mb-4 flex items-center">
                                <Filter className="mr-2 h-6 w-6 text-indigo-400" />
                                Filters
                            </h2>
                            <div className="space-y-4">
                               <Select id="filter-category" name="category" label="Category" value={filters.category} onChange={handleFilterChange}>
                                    <option value="all">All Categories</option>
                                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                </Select>
                               <Select id="filter-month" name="month" label="Month" value={filters.month} onChange={handleFilterChange}>
                                    <option value="all">All Months</option>
                                    {uniqueMonths.map(month => (
                                        <option key={month} value={month}>
                                            {new Date(month + '-02').toLocaleString('default', { month: 'long', year: 'numeric' })}
                                        </option>
                                    ))}
                                </Select>
                            </div>
                        </div>
                        <ExpenseChart expenses={expenses} />
                    </div>

                    {/* Right Column: Expense List */}
                    <div className="lg:col-span-2 bg-gray-800 p-4 sm:p-6 rounded-xl shadow-lg">
                        <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-4">
                            <h2 className="text-xl font-bold text-white">Transactions</h2>
                            <div className="text-right">
                                <p className="text-sm text-gray-400">Total Spent</p>
                                <p className="text-2xl font-bold text-indigo-400">${totalExpenses.toFixed(2)}</p>
                            </div>
                        </div>

                        <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-2">
                             {filteredExpenses.length > 0 ? filteredExpenses.map(expense => (
                                <div key={expense.id} className="bg-gray-700/50 p-4 rounded-lg flex items-center justify-between hover:bg-gray-700 transition-colors duration-200">
                                    <div className="flex items-center">
                                        <div className={`w-3 h-10 rounded-full mr-4 bg-${['red','blue','green','yellow','purple'][categories.indexOf(expense.category) % 5]}-500`}></div>
                                        <div>
                                            <p className="font-semibold text-white">{expense.title}</p>
                                            <p className="text-sm text-gray-400">{expense.category} &bull; {new Date(expense.date).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center">
                                       <p className="text-lg font-semibold text-white mr-4">${expense.amount.toFixed(2)}</p>
                                       <button onClick={() => handleDeleteExpense(expense.id)} className="text-gray-500 hover:text-red-500 transition-colors">
                                            <Trash2 size={18} />
                                       </button>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-10">
                                    <p className="text-gray-400">No expenses found for the selected filters.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
