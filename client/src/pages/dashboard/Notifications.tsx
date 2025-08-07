import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, AlertTriangle, CheckCircle, Clock, Calendar, X } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Notification } from "@shared/schema";

export default function Notifications() {
  const { t } = useLanguage();
  const { toast } = useToast();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ['/api/notifications'],
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('PUT', `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: t('error'),
        description: "Failed to mark notification as read",
        variant: "destructive",
      });
    },
  });

  const confirmMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('PUT', `/api/notifications/${id}/confirm`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
      toast({
        title: t('success'),
        description: "Notification confirmed successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: t('error'),
        description: "Failed to confirm notification",
        variant: "destructive",
      });
    },
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'payment_due':
      case 'payment_overdue':
        return <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />;
      case 'lease_expiring':
        return <Calendar className="w-6 h-6 text-orange-600 dark:text-orange-400" />;
      case 'payment_received':
        return <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />;
      default:
        return <Bell className="w-6 h-6 text-blue-600 dark:text-blue-400" />;
    }
  };

  const getNotificationBorderColor = (type: string) => {
    switch (type) {
      case 'payment_due':
      case 'payment_overdue':
        return 'border-l-yellow-400';
      case 'lease_expiring':
        return 'border-l-orange-400';
      case 'payment_received':
        return 'border-l-green-400';
      default:
        return 'border-l-blue-400';
    }
  };

  const getNotificationBackground = (type: string) => {
    switch (type) {
      case 'payment_due':
      case 'payment_overdue':
        return 'bg-yellow-50 dark:bg-yellow-900/20';
      case 'lease_expiring':
        return 'bg-orange-50 dark:bg-orange-900/20';
      case 'payment_received':
        return 'bg-green-50 dark:bg-green-900/20';
      default:
        return 'bg-blue-50 dark:bg-blue-900/20';
    }
  };

  const getDaysUntilDue = (dueDate: string | null) => {
    if (!dueDate) return null;
    
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-40" />
        </div>
        
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <Skeleton className="w-12 h-12 rounded-lg" />
                  <div className="flex-1">
                    <Skeleton className="h-5 w-48 mb-2" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <Skeleton className="h-8 w-24" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Sort notifications by created date, unread first
  const sortedNotifications = notifications?.sort((a: Notification, b: Notification) => {
    if (a.isRead === b.isRead) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    return a.isRead ? 1 : -1;
  }) || [];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-2xl font-semibold text-foreground">
          {t('notifications')}
        </h1>
        
        {notifications && notifications.some((n: Notification) => !n.isRead) && (
          <Badge variant="secondary" className="ml-2">
            {notifications.filter((n: Notification) => !n.isRead).length} new
          </Badge>
        )}
      </motion.div>

      <AnimatePresence>
        {sortedNotifications && sortedNotifications.length > 0 ? (
          <div className="space-y-4">
            {sortedNotifications.map((notification: Notification, index: number) => {
              const daysLeft = getDaysUntilDue(notification.dueDate);
              
              return (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <Card className={`hover:shadow-lg transition-all duration-300 border-l-4 ${getNotificationBorderColor(notification.type)} ${
                    !notification.isRead ? getNotificationBackground(notification.type) : ''
                  }`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4 flex-1">
                          <div className="p-2 rounded-lg bg-background">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h4 className={`font-medium ${
                                !notification.isRead ? 'text-foreground font-semibold' : 'text-foreground'
                              }`}>
                                {notification.title}
                              </h4>
                              {!notification.isRead && (
                                <div className="w-2 h-2 bg-primary rounded-full" />
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {notification.message}
                            </p>
                            
                            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                              <span className="flex items-center">
                                <Clock className="w-3 h-3 mr-1" />
                                {new Date(notification.createdAt).toLocaleDateString()} {new Date(notification.createdAt).toLocaleTimeString()}
                              </span>
                              
                              {daysLeft !== null && (
                                <span className={`flex items-center ${
                                  daysLeft <= 0 ? 'text-red-600' : daysLeft <= 3 ? 'text-yellow-600' : 'text-muted-foreground'
                                }`}>
                                  <Calendar className="w-3 h-3 mr-1" />
                                  {daysLeft <= 0 
                                    ? 'Overdue' 
                                    : `${daysLeft} ${t('days_left')}`
                                  }
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2 ml-4">
                          {!notification.isRead && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markAsReadMutation.mutate(notification.id)}
                              disabled={markAsReadMutation.isPending}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                          
                          {notification.type === 'payment_due' && !notification.isConfirmed && (
                            <Button
                              size="sm"
                              onClick={() => confirmMutation.mutate(notification.id)}
                              disabled={confirmMutation.isPending}
                            >
                              {confirmMutation.isPending ? t('loading') : t('confirm')}
                            </Button>
                          )}
                          
                          {notification.isConfirmed && (
                            <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                              Confirmed
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              No notifications yet
            </h3>
            <p className="text-muted-foreground mb-4">
              You'll receive notifications about upcoming payments and important events.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
