import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Database,
  FolderKanban,
  FileBarChart,
  Users,
  Upload,
  Plus,
  UserPlus,
  ArrowRight,
  Clock,
  MessageSquare,
  FileUp,
  Share2,
} from 'lucide-react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { KPICard } from '@/components/kpi-card';
import { ChartCard } from '@/components/chart-card';
import { useDatasetStore, useProjectStore, useReportStore, useActivityStore } from '@/lib/store';

const mockChartData = [
  { month: 'Jan', uploads: 4, reports: 2, queries: 45 },
  { month: 'Feb', uploads: 6, reports: 4, queries: 62 },
  { month: 'Mar', uploads: 8, reports: 5, queries: 78 },
  { month: 'Apr', uploads: 12, reports: 8, queries: 95 },
  { month: 'May', uploads: 10, reports: 7, queries: 110 },
  { month: 'Jun', uploads: 15, reports: 12, queries: 135 },
];

const mockPieData = [
  { name: 'CSV', value: 45 },
  { name: 'Excel', value: 30 },
  { name: 'JSON', value: 15 },
  { name: 'Other', value: 10 },
];

export default function Dashboard() {
  const { t } = useTranslation();
  const { datasets } = useDatasetStore();
  const { projects } = useProjectStore();
  const { reports } = useReportStore();
  const { activities } = useActivityStore();

  const quickActions = [
    { icon: Upload, label: t('dashboard.uploadData'), href: '/data', color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
    { icon: Plus, label: t('dashboard.createReport'), href: '/reports', color: 'bg-green-500/10 text-green-600 dark:text-green-400' },
    { icon: UserPlus, label: t('dashboard.inviteTeam'), href: '/team', color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400' },
  ];

  const recentActivities = activities.length > 0 ? activities.slice(0, 5) : [
    { id: '1', type: 'upload', description: 'Uploaded sales_data.csv', userName: 'Alex Johnson', timestamp: '2 hours ago' },
    { id: '2', type: 'comment', description: 'Commented on Q4 Report', userName: 'Sarah Chen', timestamp: '4 hours ago' },
    { id: '3', type: 'report', description: 'Generated Monthly Analytics', userName: 'Mike Davis', timestamp: 'Yesterday' },
    { id: '4', type: 'share', description: 'Shared Customer Insights with Client', userName: 'Alex Johnson', timestamp: 'Yesterday' },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'upload': return FileUp;
      case 'comment': return MessageSquare;
      case 'report': return FileBarChart;
      case 'share': return Share2;
      default: return Clock;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('dashboard.welcome')}, Alex!</p>
        </div>
        <Button asChild data-testid="button-upload-data">
          <Link href="/data">
            <Upload className="h-4 w-4 mr-2" />
            {t('dashboard.uploadData')}
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title={t('dashboard.totalDatasets')}
          value={datasets.length || 12}
          change={15}
          changeType="increase"
          icon={Database}
        />
        <KPICard
          title={t('dashboard.activeProjects')}
          value={projects.length || 5}
          change={8}
          changeType="increase"
          icon={FolderKanban}
        />
        <KPICard
          title={t('dashboard.reportsGenerated')}
          value={reports.length || 24}
          change={-3}
          changeType="decrease"
          icon={FileBarChart}
        />
        <KPICard
          title={t('dashboard.teamMembers')}
          value={8}
          change={0}
          changeType="neutral"
          icon={Users}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <ChartCard
          title="Activity Overview"
          type="area"
          data={mockChartData}
          xKey="month"
          yKey={['uploads', 'reports']}
          className="lg:col-span-2"
          height={280}
        />
        <ChartCard
          title="Data Sources"
          type="pie"
          data={mockPieData}
          xKey="name"
          yKey="value"
          height={280}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base font-medium">
              {t('dashboard.recentActivity')}
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/team">
                {t('dashboard.viewAll')}
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => {
                const Icon = getActivityIcon(activity.type);
                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <span className="font-medium">{activity.userName}</span>
                        {' '}
                        <span className="text-muted-foreground">{activity.description}</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {activity.timestamp}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium">
              {t('dashboard.quickActions')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {quickActions.map((action, index) => (
                <motion.div
                  key={action.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link href={action.href}>
                    <div className="flex items-center gap-3 p-3 rounded-lg hover-elevate cursor-pointer">
                      <div className={`h-10 w-10 rounded-md flex items-center justify-center ${action.color}`}>
                        <action.icon className="h-5 w-5" />
                      </div>
                      <span className="font-medium text-sm">{action.label}</span>
                      <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
