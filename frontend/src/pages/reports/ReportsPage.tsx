import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { 
  FileText, 
  Download,
  TrendingUp,
  Users,
  DollarSign,
  AlertTriangle,
  Calendar,
  BarChart3
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../lib/utils';

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState<string>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const reportTypes = [
    {
      id: 'dashboard',
      name: 'Dashboard Summary',
      description: 'Overview of key performance indicators',
      icon: BarChart3,
    },
    {
      id: 'portfolio-at-risk',
      name: 'Portfolio at Risk (PAR)',
      description: 'Analyze loans at risk of default',
      icon: AlertTriangle,
    },
    {
      id: 'loan-aging',
      name: 'Loan Aging Analysis',
      description: 'Breakdown of loans by age and status',
      icon: Calendar,
    },
    {
      id: 'branch-performance',
      name: 'Branch Performance',
      description: 'Compare performance across branches',
      icon: TrendingUp,
    },
    {
      id: 'collection-efficiency',
      name: 'Collection Efficiency',
      description: 'Track collection rates and efficiency',
      icon: DollarSign,
    },
    {
      id: 'member-growth',
      name: 'Member Growth',
      description: 'Member acquisition and retention trends',
      icon: Users,
    },
    {
      id: 'savings-mobilization',
      name: 'Savings Mobilization',
      description: 'Savings deposits and growth analysis',
      icon: DollarSign,
    },
    {
      id: 'disbursements',
      name: 'Loan Disbursements',
      description: 'Track loan disbursement trends',
      icon: FileText,
    },
  ];

  const quickStats = {
    totalMembers: 1234,
    totalDeposits: 125000000,
    activeLoans: 456,
    portfolioAtRisk: 5.2,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Reports & Analytics</h1>
        <p className="text-muted-foreground">Generate and export comprehensive reports</p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quickStats.totalMembers.toLocaleString()}</div>
            <p className="text-xs text-green-600">+12% this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Deposits</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(quickStats.totalDeposits)}</div>
            <p className="text-xs text-green-600">+8% this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quickStats.activeLoans}</div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">PAR 30</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{quickStats.portfolioAtRisk}%</div>
            <p className="text-xs text-red-600">Portfolio at risk</p>
          </CardContent>
        </Card>
      </div>

      {/* Report Generator */}
      <Card>
        <CardHeader>
          <CardTitle>Generate Report</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium">Report Type</label>
                <select
                  value={selectedReport}
                  onChange={(e) => setSelectedReport(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                >
                  <option value="">Select a report...</option>
                  {reportTypes.map((report) => (
                    <option key={report.id} value={report.id}>
                      {report.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md text-sm"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button disabled={!selectedReport}>
                <FileText className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
              <Button variant="outline" disabled={!selectedReport}>
                <Download className="h-4 w-4 mr-2" />
                Export PDF
              </Button>
              <Button variant="outline" disabled={!selectedReport}>
                <Download className="h-4 w-4 mr-2" />
                Export Excel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Available Reports */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Available Reports</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reportTypes.map((report) => {
            const Icon = report.icon;
            return (
              <Card key={report.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-base">{report.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{report.description}</p>
                  <Button variant="link" className="mt-2 p-0 h-auto" size="sm">
                    View Report →
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}