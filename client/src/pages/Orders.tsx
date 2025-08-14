import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/useToast';
import { Search, Plus, Filter, Eye, Edit, Trash2, MoreHorizontal, RefreshCw, AlertTriangle, XCircle, Percent } from 'lucide-react';
import { getOrders, deleteOrder, markOrderAsFailure, reopenOrder, applyDiscountToOrder, type Order, type MarkFailureRequest, type ApplyDiscountRequest } from '@/api/orders';
import OrderDetailsDialog from '@/components/dialogs/OrderDetailsDialog';
import OrderEditDialog from '@/components/dialogs/OrderEditDialog';
import OrderCreateDialog from '@/components/dialogs/OrderCreateDialog';

const Orders = () => {
  console.log('[ORDERS_PAGE] ===== COMPONENT STARTING TO RENDER =====');
  console.log('[ORDERS_PAGE] Component function called at:', new Date().toISOString());

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showFailureDialog, setShowFailureDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDiscountDialog, setShowDiscountDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [failureType, setFailureType] = useState<'lost' | 'cancelled'>('lost');
  const [failureReason, setFailureReason] = useState('');
  const [failureNote, setFailureNote] = useState('');
  const [includeInactive, setIncludeInactive] = useState(false);
  const [discountForm, setDiscountForm] = useState({
    customerDiscount: 0,
    contractorDiscount: 0
  });
  const { toast } = useToast();

  console.log('[ORDERS_PAGE] State initialized:', {
    ordersCount: orders.length,
    loading,
    searchTerm,
    statusFilter,
    currentPage,
    totalPages,
    includeInactive
  });

  const statusOptions = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'new', label: 'Mới' },
    { value: 'quoted', label: 'Đã báo giá' },
    { value: 'awaiting_payment', label: 'Chờ thanh toán' },
    { value: 'paid', label: 'Đã thanh toán' },
    { value: 'in_progress', label: 'Đang thực hiện' },
    { value: 'completed', label: 'Hoàn thành' },
    { value: 'delivered', label: 'Đã giao' },
    { value: 'archived', label: 'Lưu trữ' },
    { value: 'lost', label: 'Thất bại' },
    { value: 'cancelled', label: 'Đã hủy' }
  ];

  const failureReasonOptions = [
    { value: 'price_too_high', label: 'Giá quá cao' },
    { value: 'timeline_not_met', label: 'Không đạt yêu cầu thời gian' },
    { value: 'chose_competitor', label: 'Khách hàng chọn đối tác khác' },
    { value: 'project_cancelled', label: 'Dự án bị hủy' },
    { value: 'client_changed_mind', label: 'Khách hàng thay đổi ý định' },
    { value: 'other', label: 'Khác' }
  ];

  const getLanguageCode = (languageKey?: string): string => {
      if (!languageKey) return 'n/a';
      const parts = languageKey.toLowerCase().split(' ');
      return parts[parts.length - 1].substring(0, 2);
  };

  const formatLanguagePairShort = (sourceLanguage?: string, targetLanguage?: string): string => {
    const sourceCode = getLanguageCode(sourceLanguage);
    const targetCode = getLanguageCode(targetLanguage);
    return `${sourceCode} → ${targetCode}`;
  };

  const fetchOrders = useCallback(async (pageToFetch = 1) => {
    console.log('[ORDERS_PAGE] ===== FETCH ORDERS FUNCTION CALLED =====');
    console.log('[ORDERS_PAGE] fetchOrders called with page:', pageToFetch);
    console.log('[ORDERS_PAGE] Current state when fetchOrders called:', {
      statusFilter,
      searchTerm,
      includeInactive,
      loading
    });

    try {
      console.log('[ORDERS_PAGE] Setting loading to true...');
      setLoading(true);

      const params: any = { page: pageToFetch, limit: 10, includeInactive };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (searchTerm) params.search = searchTerm;

      console.log('[ORDERS_PAGE] Final API params prepared:', params);
      console.log('[ORDERS_PAGE] About to call getOrders API function...');

      const response = await getOrders(params);

      console.log('[ORDERS_PAGE] ===== API RESPONSE RECEIVED =====');
      console.log('[ORDERS_PAGE] Response type:', typeof response);
      console.log('[ORDERS_PAGE] Response:', response);

      if (response && response.success) {
        console.log('[ORDERS_PAGE] API call successful!');
        console.log('[ORDERS_PAGE] Orders received:', response.orders?.length || 0);
        console.log('[ORDERS_PAGE] Setting orders state...');
        setOrders(response.orders || []);
        console.log('[ORDERS_PAGE] Setting totalPages state...');
        setTotalPages(response.totalPages || 1);
        console.log('[ORDERS_PAGE] Setting currentPage state...');
        setCurrentPage(response.currentPage || 1);
        console.log('[ORDERS_PAGE] State updates completed');
      } else {
        console.error('[ORDERS_PAGE] API call failed - response.success is false:', response);
        toast({ variant: "destructive", title: "Lỗi", description: "Không thể tải danh sách đơn hàng" });
      }
    } catch (error) {
      console.error('[ORDERS_PAGE] ===== ERROR IN FETCH ORDERS =====');
      console.error('[ORDERS_PAGE] Error type:', typeof error);
      console.error('[ORDERS_PAGE] Error:', error);
      console.error('[ORDERS_PAGE] Error message:', error instanceof Error ? error.message : 'Unknown error');
      console.error('[ORDERS_PAGE] Error stack:', error instanceof Error ? error.stack : 'No stack trace');

      toast({
        variant: "destructive",
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Không thể tải danh sách đơn hàng"
      });
    } finally {
      console.log('[ORDERS_PAGE] Setting loading to false...');
      setLoading(false);
      console.log('[ORDERS_PAGE] fetchOrders function completed');
    }
  }, [statusFilter, searchTerm, includeInactive, toast]);

  // First useEffect - for currentPage changes
  useEffect(() => {
    console.log('[ORDERS_PAGE] ===== USEEFFECT 1 TRIGGERED (currentPage) =====');
    console.log('[ORDERS_PAGE] currentPage changed to:', currentPage);
    console.log('[ORDERS_PAGE] Setting up timeout for currentPage change...');

    const handler = setTimeout(() => {
      console.log('[ORDERS_PAGE] Timeout handler executing for currentPage:', currentPage);
      console.log('[ORDERS_PAGE] Calling fetchOrders from currentPage useEffect...');
      fetchOrders(currentPage);
    }, 300);

    return () => {
      console.log('[ORDERS_PAGE] Cleanup timeout for currentPage');
      clearTimeout(handler);
    };
  }, [currentPage, fetchOrders]);

  // Second useEffect - for filter changes
  useEffect(() => {
    console.log('[ORDERS_PAGE] ===== USEEFFECT 2 TRIGGERED (filters) =====');
    console.log('[ORDERS_PAGE] Filters changed:', { statusFilter, searchTerm, includeInactive });
    console.log('[ORDERS_PAGE] Setting up timeout for filter change...');

    const handler = setTimeout(() => {
      console.log('[ORDERS_PAGE] Timeout handler executing for filters change');
      if (currentPage !== 1) {
        console.log('[ORDERS_PAGE] Resetting to page 1 due to filter change');
        setCurrentPage(1);
      } else {
        console.log('[ORDERS_PAGE] Already on page 1, fetching orders directly');
        console.log('[ORDERS_PAGE] Calling fetchOrders from filters useEffect...');
        fetchOrders(1);
      }
    }, 300);

    return () => {
      console.log('[ORDERS_PAGE] Cleanup timeout for filters');
      clearTimeout(handler);
    };
  }, [statusFilter, searchTerm, includeInactive, currentPage, fetchOrders]);

  // Third useEffect - component mount
  useEffect(() => {
    console.log('[ORDERS_PAGE] ===== COMPONENT MOUNT USEEFFECT =====');
    console.log('[ORDERS_PAGE] Component mounted, triggering initial data load...');

    // Force initial load
    console.log('[ORDERS_PAGE] Calling fetchOrders directly on mount...');
    fetchOrders(1);
  }, []); // Empty dependency array - only runs on mount

  const handleViewDetails = (order: Order) => {
    console.log('[ORDERS_PAGE] handleViewDetails called for order:', order._id);
    setSelectedOrder(order);
    setShowDetailsDialog(true);
  };

  const handleEditOrder = (order: Order) => {
    console.log('[ORDERS_PAGE] handleEditOrder called for order:', order._id);
    setSelectedOrder(order);
    setShowEditDialog(true);
  };

  const handleDiscountClick = (order: Order) => {
    console.log('[ORDERS_PAGE] handleDiscountClick called for order:', order._id);
    setSelectedOrder(order);
    setDiscountForm({
      customerDiscount: order.discountPercentCustomer || 0,
      contractorDiscount: order.discountPercentContractor || 0
    });
    setShowDiscountDialog(true);
  };

  const handleApplyDiscount = async () => {
    if (!selectedOrder) return;
    console.log('[ORDERS_PAGE] handleApplyDiscount called for order:', selectedOrder._id);
    try {
      const discountData: ApplyDiscountRequest = {
        customerDiscount: discountForm.customerDiscount,
        contractorDiscount: discountForm.contractorDiscount
      };
      console.log('[ORDERS_PAGE] Applying discount:', discountData);
      const response = await applyDiscountToOrder(selectedOrder._id, discountData);
      if (response.success) {
        console.log('[ORDERS_PAGE] Discount applied successfully');
        toast({ title: "Thành công", description: "Chiết khấu đã được áp dụng" });
        setShowDiscountDialog(false);
        fetchOrders(currentPage);
      }
    } catch (error) {
      console.error('[ORDERS_PAGE] Error applying discount:', error);
      toast({ variant: "destructive", title: "Lỗi", description: error instanceof Error ? error.message : "Không thể áp dụng chiết khấu" });
    }
  };

  const handleOrderUpdated = () => {
    console.log('[ORDERS_PAGE] handleOrderUpdated called');
    fetchOrders(currentPage);
  };

  const handleOrderCreated = () => {
    console.log('[ORDERS_PAGE] handleOrderCreated called');
    fetchOrders(1);
  };

  const handleMarkAsFailure = async () => {
    if (!selectedOrder) return;
    console.log('[ORDERS_PAGE] handleMarkAsFailure called for order:', selectedOrder._id);
    if (!failureReason) {
      console.log('[ORDERS_PAGE] No failure reason provided');
      toast({ variant: "destructive", title: "Lỗi", description: "Vui lòng chọn lý do" });
      return;
    }
    if (failureReason === 'other' && !failureNote.trim()) {
      console.log('[ORDERS_PAGE] Other reason selected but no note provided');
      toast({ variant: "destructive", title: "Lỗi", description: "Vui lòng nhập ghi chú cho lý do 'Khác'" });
      return;
    }
    try {
      const failureData: MarkFailureRequest = { status: failureType, reason: failureReason as any, note: failureNote };
      console.log('[ORDERS_PAGE] Marking order as failure:', failureData);
      const response = await markOrderAsFailure(selectedOrder._id, failureData);
      if (response.success) {
        console.log('[ORDERS_PAGE] Order marked as failure successfully');
        toast({ title: "Thành công", description: response.message });
        setShowFailureDialog(false);
        fetchOrders(currentPage);
      }
    } catch (error) {
      console.error('[ORDERS_PAGE] Error marking order as failure:', error);
      toast({ variant: "destructive", title: "Lỗi", description: error instanceof Error ? error.message : "Thao tác thất bại" });
    }
  };

  const handleReopenOrder = async (order: Order) => {
    console.log('[ORDERS_PAGE] handleReopenOrder called for order:', order._id);
    try {
      const response = await reopenOrder(order._id);
      if (response.success) {
        console.log('[ORDERS_PAGE] Order reopened successfully');
        toast({ title: "Thành công", description: response.message });
        fetchOrders(currentPage);
      }
    } catch (error) {
      console.error('[ORDERS_PAGE] Error reopening order:', error);
      toast({ variant: "destructive", title: "Lỗi", description: error instanceof Error ? error.message : "Không thể khôi phục" });
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    console.log('[ORDERS_PAGE] handleDeleteOrder called for order:', orderId);
    try {
      const response = await deleteOrder(orderId);
      if (response.success) {
        console.log('[ORDERS_PAGE] Order deleted successfully');
        toast({ title: "Thành công", description: "Đã xóa đơn hàng" });
        fetchOrders(currentPage);
      }
    } catch (error) {
      console.error('[ORDERS_PAGE] Error deleting order:', error);
      toast({ variant: "destructive", title: "Lỗi", description: error instanceof Error ? error.message : "Không thể xóa" });
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'new': { variant: 'secondary' as const, label: 'Mới' },
      'lost': { variant: 'destructive' as const, label: 'Thất bại' },
      'cancelled': { variant: 'destructive' as const, label: 'Đã hủy' }
      // Add other statuses for a complete mapping
    };
    const config = statusConfig[status as keyof typeof statusConfig] || { variant: 'outline' as const, label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatCurrency = (amount?: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  const formatDate = (dateString?: string) => dateString ? new Date(dateString).toLocaleDateString('vi-VN') : 'N/A';

  const getDiscountDisplay = (order: Order) => {
    const discount = order.discountPercentCustomer || 0;
    return discount > 0 ? `-${discount}%` : '—';
  };

  const getTotalPriceDisplay = (order: Order) => {
    const finalPrice = order.pricing?.customer?.total || 0;
    const originalPrice = (order.pricing?.customer?.subtotal || 0) + (order.pricing?.customer?.extraSealFee || 0) + (order.pricing?.customer?.urgencyFee || 0);

    if (finalPrice < originalPrice) {
      return (
        <div className="flex flex-col text-right">
          <span className="font-medium text-green-600">{formatCurrency(finalPrice)}</span>
          <span className="text-xs text-gray-500 line-through">{formatCurrency(originalPrice)}</span>
        </div>
      );
    }
    return <span className="font-medium">{formatCurrency(finalPrice)}</span>;
  };

  const openFailureDialog = (order: Order, type: 'lost' | 'cancelled') => {
    console.log('[ORDERS_PAGE] openFailureDialog called for order:', order._id, 'type:', type);
    setSelectedOrder(order);
    setFailureType(type);
    setFailureReason('');
    setFailureNote('');
    setShowFailureDialog(true);
  };

  console.log('[ORDERS_PAGE] ===== ABOUT TO RENDER JSX =====');
  console.log('[ORDERS_PAGE] Final render state:', {
    ordersCount: orders.length,
    loading,
    totalPages,
    currentPage
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Quản lý đơn hàng</h1>
        <Button onClick={() => setShowCreateDialog(true)}><Plus className="h-4 w-4 mr-2" />Tạo đơn hàng mới</Button>
      </div>

      <Card>
        <CardHeader><CardTitle>Bộ lọc và tìm kiếm</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input placeholder="Tìm theo mã ĐH, tên, email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-52"><SelectValue placeholder="Lọc trạng thái" /></SelectTrigger>
              <SelectContent>{statusOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
            </Select>
            <div className="flex items-center space-x-2">
              <Checkbox id="includeInactive" checked={includeInactive} onCheckedChange={(c) => setIncludeInactive(c as boolean)} />
              <Label htmlFor="includeInactive">Bao gồm đơn thất bại/hủy</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Danh sách đơn hàng</CardTitle><CardDescription>Trang {currentPage} / {totalPages}</CardDescription></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
                <TableHead>Mã ĐH</TableHead><TableHead>Khách hàng</TableHead><TableHead>Ngôn ngữ</TableHead>
                <TableHead>Chuyên ngành</TableHead><TableHead>Trạng thái</TableHead>
                <TableHead className="text-center">Chiết khấu</TableHead><TableHead className="text-right">Tổng tiền</TableHead>
                <TableHead>Ngày tạo</TableHead><TableHead>Hạn giao</TableHead><TableHead className="text-right">Thao tác</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={10} className="h-24 text-center"><RefreshCw className="h-6 w-6 animate-spin inline-block" /></TableCell></TableRow>
              ) : orders.length > 0 ? (
                orders.map(order => {
                  console.log('[ORDERS_PAGE] Rendering order row:', order._id, order.clientName);
                  return (
                    <TableRow key={order._id}>
                      <TableCell className="font-medium">#{order.orderNumber}</TableCell>
                      <TableCell><div><div className="font-medium">{order.clientName}</div><div className="text-sm text-gray-500">{order.clientEmail}</div></div></TableCell>
                      <TableCell><span className="font-mono text-sm">{formatLanguagePairShort(order.sourceLanguage, order.targetLanguage)}</span></TableCell>
                      <TableCell>{order.documentType}</TableCell>
                      <TableCell>{getStatusBadge(order.status)}</TableCell>
                      <TableCell className="text-center">
                          <span className={`font-medium cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 px-2 py-1 rounded transition-colors ${order.discountPercentCustomer ? 'text-orange-600' : 'text-gray-400'}`} onClick={() => handleDiscountClick(order)}>
                              {getDiscountDisplay(order)}
                          </span>
                      </TableCell>
                      <TableCell className="text-right">{getTotalPriceDisplay(order)}</TableCell>
                      <TableCell>{formatDate(order.createdAt)}</TableCell>
                      <TableCell>{formatDate(order.estimatedDelivery)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger><DropdownMenuContent align="end">
                          <DropdownMenuLabel>Thao tác</DropdownMenuLabel><DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleViewDetails(order)}><Eye className="mr-2 h-4 w-4" />Xem chi tiết</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditOrder(order)}><Edit className="mr-2 h-4 w-4" />Chỉnh sửa</DropdownMenuItem><DropdownMenuSeparator />
                          {(order.status === 'lost' || order.status === 'cancelled') ? (
                            <DropdownMenuItem onClick={() => handleReopenOrder(order)}><RefreshCw className="mr-2 h-4 w-4" />Khôi phục</DropdownMenuItem>
                          ) : (
                            <><DropdownMenuItem onClick={() => openFailureDialog(order, 'lost')}><AlertTriangle className="mr-2 h-4 w-4" />Đánh dấu thất bại</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openFailureDialog(order, 'cancelled')}><XCircle className="mr-2 h-4 w-4" />Đánh dấu hủy</DropdownMenuItem></>
                          )}
                          <DropdownMenuSeparator /><AlertDialog><AlertDialogTrigger asChild><DropdownMenuItem onSelect={e => e.preventDefault()} className="text-red-600"><Trash2 className="mr-2 h-4 w-4" />Xóa đơn hàng</DropdownMenuItem></AlertDialogTrigger><AlertDialogContent>
                            <AlertDialogHeader><AlertDialogTitle>Xác nhận xóa</AlertDialogTitle><AlertDialogDescription>Bạn có chắc muốn xóa vĩnh viễn đơn hàng #{order.orderNumber}? Hành động này không thể hoàn tác.</AlertDialogDescription></AlertDialogHeader>
                            <AlertDialogFooter><AlertDialogCancel>Hủy</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteOrder(order._id)}>Xóa</AlertDialogAction></AlertDialogFooter>
                          </AlertDialogContent></AlertDialog>
                        </DropdownMenuContent></DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow><TableCell colSpan={10} className="h-24 text-center">Không tìm thấy đơn hàng nào.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
          {totalPages > 1 && (
            <div className="flex justify-center items-center mt-6 space-x-2">
              <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1}>Trước</Button>
              <span className="text-sm">Trang {currentPage} / {totalPages}</span>
              <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>Sau</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <OrderCreateDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} onOrderCreated={handleOrderCreated} />
      {selectedOrder && <OrderDetailsDialog order={selectedOrder} open={showDetailsDialog} onOpenChange={setShowDetailsDialog} />}
      {selectedOrder && <OrderEditDialog order={selectedOrder} open={showEditDialog} onOpenChange={setShowEditDialog} onOrderUpdated={handleOrderUpdated} />}

      <Dialog open={showDiscountDialog} onOpenChange={setShowDiscountDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle><div className="flex items-center gap-2"><Percent className="h-5 w-5" />Áp dụng Chiết khấu - ĐH #{selectedOrder?.orderNumber}</div></DialogTitle>
            <DialogDescription>Điều chỉnh tỉ lệ chiết khấu cho khách hàng.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label htmlFor="customerDiscount">Chiết khấu khách hàng (%)</Label><Input id="customerDiscount" type="number" min="0" max="100" value={discountForm.customerDiscount} onChange={(e) => setDiscountForm(prev => ({ ...prev, customerDiscount: parseFloat(e.target.value) || 0 }))} /></div>
            <div><Label htmlFor="contractorDiscount">Chiết khấu CTV (%)</Label><Input id="contractorDiscount" type="number" min="0" max="100" value={discountForm.contractorDiscount} onChange={(e) => setDiscountForm(prev => ({ ...prev, contractorDiscount: parseFloat(e.target.value) || 0 }))} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setShowDiscountDialog(false)}>Hủy</Button><Button onClick={handleApplyDiscount}>Áp dụng</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showFailureDialog} onOpenChange={setShowFailureDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Đánh dấu đơn hàng #{selectedOrder?.orderNumber} là {failureType === 'lost' ? 'Thất bại' : 'Đã hủy'}</DialogTitle>
            <DialogDescription>Vui lòng cung cấp lý do để phục vụ cho việc báo cáo sau này.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div><Label htmlFor="failureReason">Lý do *</Label><Select value={failureReason} onValueChange={setFailureReason}>
              <SelectTrigger><SelectValue placeholder="Chọn một lý do..." /></SelectTrigger>
              <SelectContent>{failureReasonOptions.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}</SelectContent>
            </Select></div>
            {failureReason === 'other' && (<div><Label htmlFor="failureNote">Ghi chú (nếu có)</Label><Textarea id="failureNote" value={failureNote} onChange={e => setFailureNote(e.target.value)} /></div>)}
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setShowFailureDialog(false)}>Hủy</Button><Button variant="destructive" onClick={handleMarkAsFailure}>Xác nhận</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Orders;