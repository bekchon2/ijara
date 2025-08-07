import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, Edit2, Trash2, User, Phone, CreditCard, Calendar } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Tenant, InsertTenant, Property } from "@shared/schema";

export default function Tenants() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [formData, setFormData] = useState<InsertTenant>({
    propertyId: '',
    firstName: '',
    lastName: '',
    middleName: '',
    passportNumber: '',
    phoneNumber: '',
    rentAmount: '0',
    currency: 'USD',
    startDate: new Date(),
    endDate: undefined,
  });

  const { data: tenants, isLoading: tenantsLoading } = useQuery({
    queryKey: ['/api/tenants'],
  });

  const { data: properties, isLoading: propertiesLoading } = useQuery({
    queryKey: ['/api/properties'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertTenant) => {
      await apiRequest('POST', '/api/tenants', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tenants'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      setIsDialogOpen(false);
      resetForm();
      toast({
        title: t('success'),
        description: "Tenant created successfully",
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
        description: "Failed to create tenant",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertTenant> }) => {
      await apiRequest('PUT', `/api/tenants/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tenants'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      setIsDialogOpen(false);
      setEditingTenant(null);
      resetForm();
      toast({
        title: t('success'),
        description: "Tenant updated successfully",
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
        description: "Failed to update tenant",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/tenants/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tenants'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      toast({
        title: t('success'),
        description: "Tenant deleted successfully",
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
        description: "Failed to delete tenant",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      propertyId: '',
      firstName: '',
      lastName: '',
      middleName: '',
      passportNumber: '',
      phoneNumber: '',
      rentAmount: '0',
      currency: 'USD',
      startDate: new Date(),
      endDate: undefined,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingTenant) {
      updateMutation.mutate({ id: editingTenant.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (tenant: Tenant & { property: Property }) => {
    setEditingTenant(tenant);
    setFormData({
      propertyId: tenant.propertyId,
      firstName: tenant.firstName,
      lastName: tenant.lastName,
      middleName: tenant.middleName || '',
      passportNumber: tenant.passportNumber,
      phoneNumber: tenant.phoneNumber || '',
      rentAmount: tenant.rentAmount,
      currency: tenant.currency || 'USD',
      startDate: new Date(tenant.startDate),
      endDate: tenant.endDate ? new Date(tenant.endDate) : undefined,
    });
    setIsDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingTenant(null);
    resetForm();
    setIsDialogOpen(true);
  };

  const formatPassport = (value: string) => {
    // Remove all non-alphanumeric characters
    const cleaned = value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    
    // Format as AA1234567 (2 letters + 7 numbers)
    if (cleaned.length <= 2) {
      return cleaned;
    } else if (cleaned.length <= 9) {
      return cleaned.substring(0, 2) + cleaned.substring(2);
    }
    return cleaned.substring(0, 9);
  };

  if (tenantsLoading || propertiesLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-10 w-36" />
        </div>
        <div className="grid gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Skeleton className="w-12 h-12 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-6 w-48" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Skeleton className="h-9 w-20" />
                    <Skeleton className="h-9 w-20" />
                  </div>
                </div>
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
          {t('tenants')}
        </h1>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAdd}>
              <Plus className="w-4 h-4 mr-2" />
              {t('add_tenant')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingTenant ? t('edit') : t('add_tenant')}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="space-y-2">
                <Label htmlFor="property">{t('select_property')}</Label>
                <Select
                  value={formData.propertyId}
                  onValueChange={(value) => setFormData({ ...formData, propertyId: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('select_property')} />
                  </SelectTrigger>
                  <SelectContent>
                    {properties?.map((property: Property) => (
                      <SelectItem key={property.id} value={property.id}>
                        {property.address}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">{t('first_name')}</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="John"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="lastName">{t('last_name')}</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Doe"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="middleName">{t('middle_name')}</Label>
                <Input
                  id="middleName"
                  value={formData.middleName}
                  onChange={(e) => setFormData({ ...formData, middleName: e.target.value })}
                  placeholder="Smith"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="passport">{t('passport_number')}</Label>
                <Input
                  id="passport"
                  value={formData.passportNumber}
                  onChange={(e) => setFormData({ ...formData, passportNumber: formatPassport(e.target.value) })}
                  placeholder="AA1234567"
                  maxLength={9}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone">{t('phone')}</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  placeholder="+998 90 123 45 67"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="rentAmount">{t('rent_amount')}</Label>
                <Input
                  id="rentAmount"
                  type="number"
                  step="0.01"
                  value={formData.rentAmount}
                  onChange={(e) => setFormData({ ...formData, rentAmount: e.target.value })}
                  placeholder="450.00"
                  required
                  min="0"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">{t('start_date')}</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate ? formData.startDate.toISOString().split('T')[0] : ''}
                    onChange={(e) => setFormData({ ...formData, startDate: new Date(e.target.value) })}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="endDate">{t('end_date')}</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate ? formData.endDate.toISOString().split('T')[0] : ''}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value ? new Date(e.target.value) : undefined })}
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {t('cancel')}
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {(createMutation.isPending || updateMutation.isPending) 
                    ? t('loading') 
                    : editingTenant ? t('save') : t('add_tenant')
                  }
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>

      <AnimatePresence>
        {tenants && tenants.length > 0 ? (
          <div className="space-y-4">
            {tenants.map((tenant: Tenant & { property: Property }, index: number) => (
              <motion.div
                key={tenant.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={`https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&w=48&h=48&fit=crop&crop=face`} />
                          <AvatarFallback>
                            {tenant.firstName.charAt(0)}{tenant.lastName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="text-lg font-medium text-foreground">
                            {tenant.firstName} {tenant.lastName} {tenant.middleName}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground mt-1">
                            <span className="flex items-center">
                              <User className="w-4 h-4 mr-1" />
                              {tenant.passportNumber}
                            </span>
                            {tenant.phoneNumber && (
                              <span className="flex items-center">
                                <Phone className="w-4 h-4 mr-1" />
                                {tenant.phoneNumber}
                              </span>
                            )}
                            <span className="flex items-center">
                              <CreditCard className="w-4 h-4 mr-1" />
                              ${tenant.rentAmount}/month
                            </span>
                          </div>
                          <div className="text-sm text-muted-foreground mt-1">
                            <span className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              {tenant.property.address}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <Badge variant={tenant.isActive ? "default" : "secondary"}>
                          {tenant.isActive ? t('paid') : 'Inactive'}
                        </Badge>
                        
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(tenant)}
                            disabled={updateMutation.isPending}
                          >
                            <Edit2 className="w-4 h-4 mr-1" />
                            {t('edit')}
                          </Button>
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="destructive"
                                size="sm"
                                disabled={deleteMutation.isPending}
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                {t('delete')}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Tenant</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete this tenant? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteMutation.mutate(tenant.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  {t('delete')}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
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
            <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              No tenants yet
            </h3>
            <p className="text-muted-foreground mb-4">
              Get started by adding your first tenant.
            </p>
            <Button onClick={handleAdd} disabled={!properties || properties.length === 0}>
              <Plus className="w-4 h-4 mr-2" />
              {t('add_tenant')}
            </Button>
            {(!properties || properties.length === 0) && (
              <p className="text-sm text-muted-foreground mt-2">
                You need to add properties first before adding tenants.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
