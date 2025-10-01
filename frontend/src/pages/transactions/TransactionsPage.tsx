import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { 
  ArrowLeftRight, 
  ArrowDownToLine,
  ArrowUpFromLine,
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Clock
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../lib/utils';
import { TransactionType, TransactionStatus, PaymentMethod } from '../../types';

export default function TransactionsPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TransactionType | ''>('');
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | ''>('');
  const [activeTab, setActiveTab] = useState<'all' | 'deposit' | 'withdrawal' | 'transfer'>('all');

  // Mock data
  const transactions = [
    {
      id: '1',
      transactionNumber: 'TXN-001-2024',
      transactionType: 'DEPOSIT' as TransactionType,
      amount: 500000,
      account: { accountNumber: 'ACC-001-2024', member: { firstName: 'Grace', lastName: 'Namukasa' } },
      paymentMethod: 'MOBILE_MONEY' as PaymentMethod,
      status: 'COMPLETED' as TransactionStatus,
      transactionDate: '2024-01-15T10:30:00Z',
      description: 'Mobile money deposit',
    },
    {
      id: '2',
      transactionNumber: 'TXN-002-2024',
      transactionType: 'WITHDRAWAL' as TransactionType,
      amount: 200000,
      account: { accountNumber: 'ACC-002-2024', member: { firstName: 'Moses', lastName: 'Okello' } },
      paymentMethod: 'CASH' as PaymentMethod,
      status: 'COMPLETED' as TransactionStatus,
      transactionDate: '2024-01-15T14:20:00Z',
      description: 'Cash withdrawal',
    },
    {
      id: '3',
      transactionNumber: 'TXN-003-2024',
      transactionType: 'TRANSFER' as TransactionType,
      amount: 100000,
      account: { accountNumber: 'ACC-001-2024', member: { firstName: 'Grace', lastName: 'Namukasa' } },
      paymentMethod: 'BANK_TRANSFER' as PaymentMethod,
      status: 'PENDING' as TransactionStatus,
      transactionDate: '2024-01-15T16:45:00Z',
      description: 'Transfer to savings',
    },
  ];

  const statistics = {
    totalTransactions: 5432,
    totalDeposits: 125000000,
    totalWithdrawals: 85000000,
    pendingTransactions: 23,
  };

  const getStatusBadge = (status: TransactionStatus) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      COMPLETED: 'bg-green-100 text-green-800',
      FAILED: 'bg-red-100 text-red-800',
      REVERSED: 'bg-gray-100 text-gray-800',
      CANCELLED: 'bg-gray-100 text-gray-800',
    };

    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        {status}
      </span>
    );
  };

  const getTransactionIcon = (type: TransactionType) => {
    const icons = {
      DEPOSIT: ArrowDownToLine,
      WITHDRAWAL: ArrowUpFromLine,
      TRANSFER: ArrowLeftRight,
      LOAN_DISBURSEMENT: DollarSign,
      LOAN_REPAYMENT: DollarSign,
      FEE: DollarSign,
      INTEREST: DollarSign,
      PENALTY: DollarSign,
      REVERSAL: ArrowLeftRight,
    };
    return icons[type] || ArrowLeftRight;
  };

  const getTransactionColor = (type: TransactionType) => {
    const colors = {
      DEPOSIT: 'text-green-600',
      WITHDRAWAL: 'text-red-600',
      TRANSFER: 'text-blue-600',
      LOAN_DISBURSEMENT: 'text-purple-600',
      LOAN_REPAYMENT: 'text-green-600',
      FEE: 'text-orange-600',
      INTEREST: 'text-blue-600',
      PENALTY: 'text-red-600',
      REVERSAL: 'text-gray-600',
    };
    return colors[type] || 'text-gray-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Transactions</h1>
          <p className="text-muted-foreground">Process and manage all transactions</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <ArrowDownToLine className="h-4 w-4 mr-2" />
            Deposit
          </Button>
          <Button variant="outline">
            <ArrowUpFromLine className="h-4 w-4 mr-2" />
            Withdrawal
          </Button>
          <Button>
            <ArrowLeftRight className="h-4 w-4 mr-2" />
            Transfer
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.totalTransactions.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              All time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deposits</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(statistics.totalDeposits)}</div>
            <p className="text-xs text-green-600">
              +15% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Withdrawals</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(statistics.totalWithdrawals)}</div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.pendingTransactions}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting processing
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b">
        <div className="flex gap-4">
          {['all', 'deposit', 'withdrawal', 'transfer'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as typeof activeTab)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by transaction number, account, or member..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as TransactionType | '')}
                className="px-3 py-2 border rounded-md text-sm"
                aria-label="Filter by transaction type"
              >
                <option value="">All Types</option>
                <option value="DEPOSIT">Deposit</option>
                <option value="WITHDRAWAL">Withdrawal</option>
                <option value="TRANSFER">Transfer</option>
                <option value="LOAN_DISBURSEMENT">Loan Disbursement</option>
                <option value="LOAN_REPAYMENT">Loan Repayment</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as TransactionStatus | '')}
                className="px-3 py-2 border rounded-md text-sm"
                aria-label="Filter by status"
              >
                <option value="">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="COMPLETED">Completed</option>
                <option value="FAILED">Failed</option>
              </select>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Transaction
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Account/Member
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {transactions.map((transaction) => {
                  const Icon = getTransactionIcon(transaction.transactionType);
                  const color = getTransactionColor(transaction.transactionType);
                  
                  return (
                    <tr key={transaction.id} className="hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {transaction.transactionNumber}
                        </div>
                        <div className="text-sm text-gray-500">{transaction.description}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`flex items-center gap-2 ${color}`}>
                          <Icon className="h-4 w-4" />
                          <span className="text-sm font-medium">
                            {transaction.transactionType.replace('_', ' ')}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {transaction.account.member.firstName} {transaction.account.member.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{transaction.account.accountNumber}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className={`text-sm font-medium ${
                          transaction.transactionType === 'DEPOSIT' ? 'text-green-600' : 
                          transaction.transactionType === 'WITHDRAWAL' ? 'text-red-600' : 
                          'text-gray-900'
                        }`}>
                          {transaction.transactionType === 'DEPOSIT' ? '+' : 
                           transaction.transactionType === 'WITHDRAWAL' ? '-' : ''}
                          {formatCurrency(transaction.amount)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900">
                          {transaction.paymentMethod.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(transaction.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(transaction.transactionDate, 'long')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}