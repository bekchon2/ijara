import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Home, Users, DollarSign, Clock } from "lucide-react";

export default function Overview() {
  const { t } = useLanguage();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['/api/dashboard/stats'],
  });

  const statCards = [
    {
      title: t('total_properties'),
      value: stats?.totalProperties || 0,
      icon: Home,
      color: 'text-blue-600',
    },
    {
      title: t('total_tenants'),
      value: stats?.totalTenants || 0,
      icon: Users,
      color: 'text-green-600',
    },
    {
      title: t('monthly_revenue'),
      value: stats?.monthlyRevenue ? `$${stats.monthlyRevenue.toFixed(2)}` : '$0.00',
      icon: DollarSign,
      color: 'text-purple-600',
    },
    {
      title: t('pending_payments'),
      value: stats?.pendingPayments || 0,
      icon: Clock,
      color: 'text-orange-600',
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-2xl font-semibold text-foreground">
          {t('dashboard')}
        </h1>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">
                        {stat.title}
                      </p>
                      <p className="text-2xl font-bold text-foreground">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`p-2 rounded-full bg-muted ${stat.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Revenue Chart Placeholder */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>{t('revenue_dynamics')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
              <p className="text-muted-foreground">
                {/* Chart implementation would go here */}
                {t('no_data')}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Payment Statistics */}
      {stats?.paymentStats && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>{t('payment_status')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-700 dark:text-green-300">
                        {t('paid')}
                      </p>
                      <p className="text-2xl font-bold text-green-800 dark:text-green-200">
                        {stats.paymentStats.paid}
                      </p>
                    </div>
                    <div className="p-2 bg-green-200 dark:bg-green-800 rounded-full">
                      <div className="w-2 h-2 bg-green-600 rounded-full" />
                    </div>
                  </div>
                </div>

                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-700 dark:text-red-300">
                        {t('unpaid')}
                      </p>
                      <p className="text-2xl font-bold text-red-800 dark:text-red-200">
                        {stats.paymentStats.unpaid}
                      </p>
                    </div>
                    <div className="p-2 bg-red-200 dark:bg-red-800 rounded-full">
                      <div className="w-2 h-2 bg-red-600 rounded-full" />
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
                        {t('partial')}
                      </p>
                      <p className="text-2xl font-bold text-yellow-800 dark:text-yellow-200">
                        {stats.paymentStats.partial}
                      </p>
                    </div>
                    <div className="p-2 bg-yellow-200 dark:bg-yellow-800 rounded-full">
                      <div className="w-2 h-2 bg-yellow-600 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
