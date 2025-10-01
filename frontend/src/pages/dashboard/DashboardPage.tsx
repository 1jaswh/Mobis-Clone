import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { useAuth } from '../../hooks/useAuth';
import { Users, Wallet, TrendingUp, DollarSign } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();

  const stats = [
    {
      title: 'Total Members',
      value: '1,234',
      icon: Users,
      change: '+12%',
      changeType: 'positive' as const,
    },
    {
      title: 'Total Deposits',
      value: 'UGX 45.2M',
      icon: Wallet,
      change: '+8%',
      changeType: 'positive' as const,
    },
    {
      title: 'Active Loans',
      value: '456',
      icon: TrendingUp,
      change: '+5%',
      changeType: 'positive' as const,
    },
    {
      title: 'Outstanding',
      value: 'UGX 23.8M',
      icon: DollarSign,
      change: '-3%',
      changeType: 'negative' as const,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {user?.firstName} {user?.lastName}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p
                  className={`text-xs ${
                    stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {stat.change} from last month
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">New member registered</p>
                  <p className="text-sm text-muted-foreground">John Doe - 2 hours ago</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Loan disbursed</p>
                  <p className="text-sm text-muted-foreground">UGX 5,000,000 - 4 hours ago</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Deposit received</p>
                  <p className="text-sm text-muted-foreground">UGX 500,000 - 6 hours ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              <button className="w-full text-left p-3 rounded-md hover:bg-accent transition-colors">
                <p className="font-medium">Register New Member</p>
                <p className="text-sm text-muted-foreground">Add a new member to the system</p>
              </button>
              <button className="w-full text-left p-3 rounded-md hover:bg-accent transition-colors">
                <p className="font-medium">Process Transaction</p>
                <p className="text-sm text-muted-foreground">Deposit or withdrawal</p>
              </button>
              <button className="w-full text-left p-3 rounded-md hover:bg-accent transition-colors">
                <p className="font-medium">New Loan Application</p>
                <p className="text-sm text-muted-foreground">Start a new loan application</p>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}