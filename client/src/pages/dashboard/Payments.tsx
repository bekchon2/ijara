import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, XCircle, AlertTriangle, DollarSign, Calendar, User } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Payment, Tenant, Property } from "@shared/schema";

export default function Payments() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [statusDialog, setStatusDialog] = useState<{
    open: boolean;
    payment: Payment & { tenant: Tenant & { property: Property } } | null;
    status: 'paid' | 'partial' | 'unpaid' | null;
  }>({ open: false, payment: null, status: null });
  const [partialAmount, setPartialAmount] = useState('');

  const { data: payments, isLoading } = useQuery({
    queryKey: ['/api/payments'],
  });

  const updatePaymentMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { status: string; paidAmount?: string; paidDate?: Date } }) => {
      await apiRequest('PUT', `/api/payments/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/payments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      setStatusDialog({ open: false, payment: null, status: null });
      setPartialAmount('');
      toast({
        title: t('success'),
        description: "Payment status updated successfully",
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
        description: "Failed to update payment status",
        variant: "destructive",
      });
    },
  });

  const handleUpdatePaymentStatus = (
    payment: Payment & { tenant: Tenant & { property: Property } }, 
    status: 'paid' | 'partial' | 'unpaid'
  ) => {
    if (status === 'partial') {
      setStatusDialog({ open: true, payment, status });
      setPartialAmount('');
    } else {
      const updateData = {
        status,
        paidAmount: status === 'paid' ? payment.amount : '0',
        paidDate: status === 'paid' ? new Date() : undefined,
      };
      updatePaymentMutation.mutate({ id: payment.id, data: updateData });
    }
  };

  const handlePartialPayment = () => {
    if (!statusDialog.payment || !partialAmount) return;
    
    const amount = parseFloat(partialAmount);
    const totalAmount = parseFloat(statusDialog.payment.amount);
    
    if (amount <= 0 || amount > totalAmount) {
      toast({
        title: t('error'),
        description: "Invalid payment amount",
        variant: "destructive",
      });
      return;
    }

    const updateData = {
      status: amount >= totalAmount ? 'paid' : 'partial',
      paidAmount: partialAmount,
      paidDate: new Date(),
    };
    
    updatePaymentMutation.mutate({ id: statusDialog.payment.id, data: updateData });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'unpaid':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'partial':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      default:
        return <XCircle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900 dark:text-green-200">{t('paid')}</Badge>;
      case 'unpaid':
        return <Badge variant="destructive">{t('unpaid')}</Badge>;
      case 'partial':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-200">{t('partial')}</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'text-green-600 dark:text-green-400';
      case 'unpaid':
        return 'text-red-600 dark:text-red-400';
      case 'partial':
        return 'text-yellow-600 dark:text-yellow-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-32" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <Skeleton className="w-12 h-12 rounded-lg mr-4" />
                  <div>
                    <Skeleton className="h-6 w-20 mb-2" />
                    <Skeleton className="h-8 w-12" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="grid gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div>
                      <Skeleton className="h-5 w-32 mb-1" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Calculate payment statistics
  const stats = payments ? {
    paid: payments.filter((p: Payment) => p.status === 'paid').length,
    unpaid: payments.filter((p: Payment) => p.status === 'unpaid').length,
    partial: payments.filter((p: Payment) => p.status === 'partial').length,
  } : { paid: 0, unpaid: 0, partial: 0 };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-2xl font-semibold text-foreground">
          {t('payments')}
        </h1>
      </motion.div>

      {/* Payment Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg mr-4">
                  <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {t('paid')}
                  </h3>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {stats.paid}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg mr-4">
                  <XCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {t('unpaid')}
                  </h3>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {stats.unpaid}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg mr-4">
                  <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {t('partial')}
                  </h3>
                  <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                    {stats.partial}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Payments List */}
      <AnimatePresence>
        {payments && payments.length > 0 ? (
          <div className="space-y-4">
            {payments.map((payment: Payment & { tenant: Tenant & { property: Property } }, index: number) => (
              <motion.div
                key={payment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="p-2 bg-muted rounded-full">
                          {getStatusIcon(payment.status)}
                        </div>
                        <div>
                          <h3 className="text-lg font-medium text-foreground">
                            {payment.tenant.firstName} {payment.tenant.lastName}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center">
                              <User className="w-4 h-4 mr-1" />
                              {payment.tenant.property.address}
                            </span>
                            <span className="flex items-center">
                              <DollarSign className="w-4 h-4 mr-1" />
                              ${payment.paidAmount}/${payment.amount}
                            </span>
                            <span className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              Due: {new Date(payment.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                          {payment.paidDate && (
                            <div className="text-sm text-muted-foreground mt-1">
                              Paid: {new Date(payment.paidDate).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        {getStatusBadge(payment.status)}
                        
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600 border-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
                            onClick={() => handleUpdatePaymentStatus(payment, 'paid')}
                            disabled={payment.status === 'paid' || updatePaymentMutation.isPending}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            {t('mark_as_paid')}
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-yellow-600 border-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
                            onClick={() => handleUpdatePaymentStatus(payment, 'partial')}
                            disabled={payment.status === 'paid' || updatePaymentMutation.isPending}
                          >
                            <AlertTriangle className="w-4 h-4 mr-1" />
                            {t('mark_as_partial')}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <DollarSign className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              No payments yet
            </h3>
            <p className="text-muted-foreground mb-4">
              Payments will appear here once you have tenants.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Partial Payment Dialog */}
      <Dialog open={statusDialog.open} onOpenChange={(open) => setStatusDialog({ ...statusDialog, open })}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('mark_as_partial')}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="partialAmount">{t('enter_amount')}</Label>
              <div className="relative">
                <DollarSign className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                <Input
                  id="partialAmount"
                  type="number"
                  step="0.01"
                  value={partialAmount}
                  onChange={(e) => setPartialAmount(e.target.value)}
                  placeholder="0.00"
                  className="pl-10"
                  min="0"
                  max={statusDialog.payment?.amount}
                />
              </div>
              {statusDialog.payment && (
                <p className="text-sm text-muted-foreground">
                  Total amount: ${statusDialog.payment.amount}
                </p>
              )}
            </div>
            
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setStatusDialog({ open: false, payment: null, status: null })}
                disabled={updatePaymentMutation.isPending}
              >
                {t('cancel')}
              </Button>
              <Button
                onClick={handlePartialPayment}
                disabled={!partialAmount || updatePaymentMutation.isPending}
              >
                {updatePaymentMutation.isPending ? t('loading') : t('confirm')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
