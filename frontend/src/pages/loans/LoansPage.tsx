import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { 
  FileText, 
  Plus, 
  Search, 
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  DollarSign,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../lib/utils';
import { LoanStatus, LoanType } from '../../types';

export default function LoansPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LoanStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<LoanType | ''>('');

  // Mock data
  const loans = [
    {
      id: '1',
      loanNumber: 'LN-001-2024',
      member: { firstName: 'Grace', lastName: 'Namukasa', memberNumber: 'MEM-001' },
      loanType: 'BUSINESS' as LoanType,
      principalAmount: 5000000,
      interestRate: 15,
      termMonths: 12,
      outstandingBalance: 4200000,
      status: 'ACTIVE' as LoanStatus,
      disbursementDate: '2024-01-15',
      maturityDate: '2025-01-15',
    },
    {
      id: '2',
      loanNumber: 'LN-002-2024',
      member: { firstName: 'Moses', lastName: 'Okello', memberNumber: 'MEM-002' },
      loanType: 'PERSONAL' as LoanType,
      principalAmount: 2000000,
      interestRate: 18,
      termMonths: 6,
      outstandingBalance: 0,
      status: 'PAID_OFF' as LoanStatus,
      disbursementDate: '2023-12-01',
      maturityDate: '2024-06-01',
    },
    {
      id: '3',
      loanNumber: 'LN-003-2024',
      member: { firstName: 'Rebecca', lastName: 'Nabirye', memberNumber: 'MEM-003' },
      loanType: 'AGRICULTURAL' as LoanType,
      principalAmount: 3000000,
      interestRate: 12,
      termMonths: 18,
      outstandingBalance: 3000000,
      status: 'APPROVED' as LoanStatus,
      disbursementDate: null,
      maturityDate: null,
    },
  ];

  const statistics = {
    total: 456,
    active: 320,
    disbursed: 380,
    paidOff: 120,
    defaulted: 15,
    totalDisbursed: 250000000,
    totalOutstanding: 150000000,
    portfolioAtRisk: 7500000,
    parPercentage: 5.0,
  };

  const getStatusBadge = (status: LoanStatus) => {
    const styles = {
      DRAFT: 'bg-gray-100 text-gray-800',
      SUBMITTED: 'bg-blue-100 text-blue-800',
      UNDER_REVIEW: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
      DISBURSED: 'bg-purple-100 text-purple-800',
      ACTIVE: 'bg-green-100 text-green-800',
      PAID_OFF: 'bg-gray-100 text-gray-800',
      WRITTEN_OFF: 'bg-red-100 text-red-800',
      DEFAULTED: 'bg-red-100 text-red-800',
      RESTRUCTURED: 'bg-orange-100 text-orange-800',
    };

    const icons = {
      DRAFT: Clock,
      SUBMITTED: Clock,
      UNDER_REVIEW: Clock,
      APPROVED: CheckCircle,
      REJECTED: XCircle,
      DISBURSED: DollarSign,
      ACTIVE: TrendingUp,
      PAID_OFF: CheckCircle,
      WRITTEN_OFF: XCircle,
      DEFAULTED: AlertTriangle,
      RESTRUCTURED: FileText,
    };

    const Icon = icons[status];

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        <Icon className="h-3 w-3" />
        {status.replace('_', ' ')}
      </span>
    );
  };

  const getLoanTypeColor = (type: LoanType) => {
    const colors = {
      PERSONAL: 'text-blue-600',
      BUSINESS: 'text-green-600',
      EMERGENCY: 'text-red-600',
      AGRICULTURAL: 'text-green-700',
      GROUP: 'text-purple-600',
      EDUCATION: 'text-indigo-600',
      HOUSING: 'text-orange-600',
    };
    return colors[type];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Loans</h1>
          <p className="text-muted-foreground">Manage loan applications and disbursements</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          New Loan Application
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Loans</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.total}</div>
            <p className="text-xs text-muted-foreground">
              {statistics.active} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Disbursed</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(statistics.totalDisbursed)}</div>
            <p className="text-xs text-muted-foreground">
              {statistics.disbursed} loans
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(statistics.totalOutstanding)}</div>
            <p className="text-xs text-muted-foreground">
              {((statistics.totalOutstanding / statistics.totalDisbursed) * 100).toFixed(1)}% of disbursed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Portfolio at Risk</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics.parPercentage.toFixed(1)}%</div>
            <p className="text-xs text-red-600">
              {formatCurrency(statistics.portfolioAtRisk)} at risk
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by loan number, member name, or member number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as LoanType | '')}
                className="px-3 py-2 border rounded-md text-sm"
                aria-label="Filter by loan type"
              >
                <option value="">All Types</option>
                <option value="PERSONAL">Personal</option>
                <option value="BUSINESS">Business</option>
                <option value="EMERGENCY">Emergency</option>
                <option value="AGRICULTURAL">Agricultural</option>
                <option value="GROUP">Group</option>
                <option value="EDUCATION">Education</option>
                <option value="HOUSING">Housing</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as LoanStatus | '')}
                className="px-3 py-2 border rounded-md text-sm"
                aria-label="Filter by status"
              >
                <option value="">All Status</option>
                <option value="DRAFT">Draft</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="APPROVED">Approved</option>
                <option value="ACTIVE">Active</option>
                <option value="PAID_OFF">Paid Off</option>
                <option value="DEFAULTED">Defaulted</option>
              </select>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loans Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Loan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Member
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Principal
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Outstanding
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Term
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Disbursed
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{loan.loanNumber}</div>
                      <div className="text-xs text-gray-500">{loan.interestRate}% interest</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {loan.member.firstName} {loan.member.lastName}
                      </div>
                      <div className="text-xs text-gray-500">{loan.member.memberNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-sm font-medium ${getLoanTypeColor(loan.loanType)}`}>
                        {loan.loanType}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {formatCurrency(loan.principalAmount)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {formatCurrency(loan.outstandingBalance)}
                      </div>
                      {loan.outstandingBalance > 0 && (
                        <div className="text-xs text-gray-500">
                          {((loan.outstandingBalance / loan.principalAmount) * 100).toFixed(0)}% remaining
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="text-sm text-gray-900">{loan.termMonths} months</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(loan.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {loan.disbursementDate ? formatDate(loan.disbursementDate) : 'Not disbursed'}
                      {loan.maturityDate && (
                        <div className="text-xs text-gray-400">
                          Due: {formatDate(loan.maturityDate)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" asChild>
                          <Link to={`/loans/${loan.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        {loan.status === 'APPROVED' && (
                          <Button variant="outline" size="sm">
                            Disburse
                          </Button>
                        )}
                        {loan.status === 'ACTIVE' && (
                          <Button variant="outline" size="sm">
                            Repayment
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}