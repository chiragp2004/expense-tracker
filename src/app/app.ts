import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Transaction {
  id: number;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  date: string;
}

interface FormData {
  type: 'income' | 'expense';
  category: string;
  amount: string;
  description: string;
  date: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  transactions: Transaction[] = [];
  showAddForm: boolean = false;
  filterType: 'all' | 'income' | 'expense' = 'all';
  selectedMonth: string = '';
  
  formData: FormData = {
    type: 'expense',
    category: 'Food',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  };

  categories: { [key: string]: string[] } = {
    expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Healthcare', 'Education', 'Other'],
    income: ['Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Bonus', 'Other']
  };

  categoryIcons: { [key: string]: string } = {
    'Food': '🍔',
    'Transport': '🚗',
    'Shopping': '🛍️',
    'Bills': '💡',
    'Entertainment': '🎬',
    'Healthcare': '🏥',
    'Education': '📚',
    'Salary': '💼',
    'Freelance': '💻',
    'Investment': '📈',
    'Business': '🏢',
    'Gift': '🎁',
    'Bonus': '🎉',
    'Other': '📌'
  };

  ngOnInit(): void {
    this.loadData();
    this.selectedMonth = new Date().toISOString().slice(0, 7);
  }

  loadData(): void {
    try {
      const saved = localStorage.getItem('transactions');
      if (saved) {
        this.transactions = JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      this.transactions = [];
    }
  }

  saveData(): void {
    try {
      localStorage.setItem('transactions', JSON.stringify(this.transactions));
    } catch (error) {
      console.error('Error saving data:', error);
    }
  }

  onTypeChange(): void {
    this.formData.category = this.categories[this.formData.type][0];
  }

  handleSubmit(): void {
    if (!this.formData.amount || parseFloat(this.formData.amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    const newTransaction: Transaction = {
      id: Date.now(),
      type: this.formData.type,
      category: this.formData.category,
      amount: parseFloat(this.formData.amount),
      description: this.formData.description,
      date: this.formData.date
    };

    this.transactions = [newTransaction, ...this.transactions];
    this.saveData();

    // Reset form
    this.formData = {
      type: 'expense',
      category: 'Food',
      amount: '',
      description: '',
      date: new Date().toISOString().split('T')[0]
    };
    this.showAddForm = false;
  }

  deleteTransaction(id: number): void {
    if (confirm('Are you sure you want to delete this transaction?')) {
      this.transactions = this.transactions.filter(t => t.id !== id);
      this.saveData();
    }
  }

  get filteredTransactions(): Transaction[] {
    let filtered = this.transactions;
    
    if (this.filterType !== 'all') {
      filtered = filtered.filter(t => t.type === this.filterType);
    }
    
    if (this.selectedMonth) {
      filtered = filtered.filter(t => t.date.startsWith(this.selectedMonth));
    }
    
    return filtered;
  }

  get totals(): { income: number; expenses: number; balance: number } {
    const income = this.filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = this.filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      income,
      expenses,
      balance: income - expenses
    };
  }

  get categoryBreakdown(): [string, number][] {
    const breakdown: { [key: string]: number } = {};
    
    this.filteredTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        breakdown[t.category] = (breakdown[t.category] || 0) + t.amount;
      });
    
    return Object.entries(breakdown)
      .sort((a, b) => b[1] - a[1]);
  }

  get monthlyTrend(): [string, { income: number; expense: number }][] {
    const months: { [key: string]: { income: number; expense: number } } = {};
    
    this.transactions.forEach(t => {
      const month = t.date.slice(0, 7);
      if (!months[month]) {
        months[month] = { income: 0, expense: 0 };
      }
      months[month][t.type] += t.amount;
    });
    
    return Object.entries(months)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 6)
      .reverse();
  }

  getCategoryIcon(category: string): string {
    return this.categoryIcons[category] || '📌';
  }

  getCurrentCategories(): string[] {
    return this.categories[this.formData.type];
  }

  getPercentage(amount: number): number {
    const total = this.categoryBreakdown.reduce((sum, [, amt]) => sum + amt, 0);
    return total > 0 ? (amount / total) * 100 : 0;
  }

  clearAllData(): void {
    if (confirm('Are you sure you want to delete all transactions? This cannot be undone!')) {
      this.transactions = [];
      this.saveData();
    }
  }

  openAddForm(): void {
    this.showAddForm = true;
  }

  closeAddForm(): void {
    this.showAddForm = false;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatCurrency(amount: number): string {
    return '₹' + amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  getMaxAmount(): number {
    const amounts = this.monthlyTrend.flatMap(m => [m[1].income, m[1].expense]);
    return Math.max(...amounts, 1);
  }

  trackByTransactionId(index: number, item: Transaction): number {
    return item.id;
  }

  // Add Math to template
  Math = Math;
}