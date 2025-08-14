import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/useToast';
import { updateOrder, type Order } from '@/api/orders';

interface OrderEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
  onOrderUpdated: () => void;
}

const OrderEditDialog: React.FC<OrderEditDialogProps> = ({
  open,
  onOpenChange,
  order,
  onOrderUpdated
}) => {
  const [formData, setFormData] = useState({
    clientName: '',
    clientEmail: '',
    sourceLanguage: '',
    targetLanguage: '',
    documentType: '',
    unitType: '',
    quantity: 0,
    baseRate: 0,
    specializationRate: 1,
    discountPercentCustomer: 0,
    requiresNotarization: false,
    sealType: '',
    sealFee: 0,
    copyCount: 0,
    requiresInvoice: false,
    specialInstructions: '',
    estimatedDelivery: '',
    status: ''
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const statusOptions = [
    { value: 'new', label: 'Mới' },
    { value: 'quoted', label: 'Đã báo giá' },
    { value: 'awaiting_payment', label: 'Chờ thanh toán' },
    { value: 'paid', label: 'Đã thanh toán' },
    { value: 'in_progress', label: 'Đang thực hiện' },
    { value: 'completed', label: 'Hoàn thành' },
    { value: 'delivered', label: 'Đã giao' },
    { value: 'archived', label: 'Lưu trữ' }
  ];

  const languageOptions = [
    { value: 'vi', label: 'Tiếng Việt' },
    { value: 'en', label: 'Tiếng Anh' },
    { value: 'zh', label: 'Tiếng Trung' },
    { value: 'ja', label: 'Tiếng Nhật' },
    { value: 'ko', label: 'Tiếng Hàn' },
    { value: 'fr', label: 'Tiếng Pháp' },
    { value: 'de', label: 'Tiếng Đức' },
    { value: 'es', label: 'Tiếng Tây Ban Nha' }
  ];

  const documentTypeOptions = [
    { value: 'legal', label: 'Pháp lý' },
    { value: 'medical', label: 'Y tế' },
    { value: 'technical', label: 'Kỹ thuật' },
    { value: 'business', label: 'Kinh doanh' },
    { value: 'academic', label: 'Học thuật' },
    { value: 'personal', label: 'Cá nhân' },
    { value: 'other', label: 'Khác' }
  ];

  const unitTypeOptions = [
    { value: 'word', label: 'Từ' },
    { value: 'page', label: 'Trang' },
    { value: 'document', label: 'Tài liệu' },
    { value: 'hour', label: 'Giờ' }
  ];

  const sealTypeOptions = [
    { value: 'translation', label: 'Dấu dịch thuật' },
    { value: 'notary', label: 'Dấu công chứng' },
    { value: 'apostille', label: 'Dấu Apostille' }
  ];

  useEffect(() => {
    if (order && open) {
      console.log('[ORDER_EDIT_DIALOG] Loading order data:', order);
      setFormData({
        clientName: order.clientName || '',
        clientEmail: order.clientEmail || '',
        sourceLanguage: order.sourceLanguage || '',
        targetLanguage: order.targetLanguage || '',
        documentType: order.documentType || '',
        unitType: order.unitType || '',
        quantity: order.quantity || 0,
        baseRate: order.baseRate || 0,
        specializationRate: order.specializationRate || 1,
        discountPercentCustomer: order.discountPercentCustomer || 0,
        requiresNotarization: order.requiresNotarization || false,
        sealType: order.sealType || '',
        sealFee: order.sealFee || 0,
        copyCount: order.copyCount || 0,
        requiresInvoice: order.requiresInvoice || false,
        specialInstructions: order.specialInstructions || '',
        estimatedDelivery: order.estimatedDelivery ? new Date(order.estimatedDelivery).toISOString().split('T')[0] : '',
        status: order.status || ''
      });
    }
  }, [order, open]);

  const handleInputChange = (field: string, value: any) => {
    console.log('[ORDER_EDIT_DIALOG] Field changed:', field, value);
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!order) {
      console.error('[ORDER_EDIT_DIALOG] No order selected');
      return;
    }

    // Validation
    if (!formData.clientName.trim()) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng nhập tên khách hàng"
      });
      return;
    }

    if (!formData.clientEmail.trim()) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng nhập email khách hàng"
      });
      return;
    }

    if (!formData.sourceLanguage || !formData.targetLanguage) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng chọn ngôn ngữ nguồn và đích"
      });
      return;
    }

    if (formData.sourceLanguage === formData.targetLanguage) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Ngôn ngữ nguồn và đích không thể giống nhau"
      });
      return;
    }

    if (!formData.documentType) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng chọn loại tài liệu"
      });
      return;
    }

    if (!formData.unitType) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng chọn đơn vị tính"
      });
      return;
    }

    if (formData.quantity <= 0) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Số lượng phải lớn hơn 0"
      });
      return;
    }

    if (formData.baseRate <= 0) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Đơn giá cơ bản phải lớn hơn 0"
      });
      return;
    }

    if (!formData.estimatedDelivery) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng chọn ngày giao hàng dự kiến"
      });
      return;
    }

    if (formData.requiresNotarization && !formData.sealType) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng chọn loại dấu khi yêu cầu công chứng"
      });
      return;
    }

    try {
      setLoading(true);
      console.log('[ORDER_EDIT_DIALOG] Updating order:', order._id, formData);

      const updateData = {
        ...formData,
        estimatedDelivery: new Date(formData.estimatedDelivery).toISOString()
      };

      const response = await updateOrder(order._id, updateData);

      if (response.success) {
        console.log('[ORDER_EDIT_DIALOG] Order updated successfully:', response);
        toast({
          title: "Thành công",
          description: "Đơn hàng đã được cập nhật thành công"
        });

        onOrderUpdated();
        onOpenChange(false);
      }
    } catch (error) {
      console.error('[ORDER_EDIT_DIALOG] Error updating order:', error);
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Không thể cập nhật đơn hàng"
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    const subtotal = formData.quantity * formData.baseRate * formData.specializationRate;
    const discountAmount = subtotal * (formData.discountPercentCustomer / 100);
    const afterDiscount = subtotal - discountAmount;
    const total = afterDiscount + (formData.requiresNotarization ? formData.sealFee : 0);
    return total;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa đơn hàng #{order?._id.slice(-6).toUpperCase()}</DialogTitle>
          <DialogDescription>
            Cập nhật thông tin đơn hàng dịch thuật
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Client Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Thông tin khách hàng</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="clientName">Tên khách hàng *</Label>
                <Input
                  id="clientName"
                  value={formData.clientName}
                  onChange={(e) => handleInputChange('clientName', e.target.value)}
                  placeholder="Nhập tên khách hàng"
                  required
                />
              </div>
              <div>
                <Label htmlFor="clientEmail">Email khách hàng *</Label>
                <Input
                  id="clientEmail"
                  type="email"
                  value={formData.clientEmail}
                  onChange={(e) => handleInputChange('clientEmail', e.target.value)}
                  placeholder="Nhập email khách hàng"
                  required
                />
              </div>
            </div>
          </div>

          {/* Order Status */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Trạng thái đơn hàng</h3>
            <div>
              <Label htmlFor="status">Trạng thái *</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleInputChange('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Translation Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Thông tin dịch thuật</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sourceLanguage">Ngôn ngữ nguồn *</Label>
                <Select
                  value={formData.sourceLanguage}
                  onValueChange={(value) => handleInputChange('sourceLanguage', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn ngôn ngữ nguồn" />
                  </SelectTrigger>
                  <SelectContent>
                    {languageOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="targetLanguage">Ngôn ngữ đích *</Label>
                <Select
                  value={formData.targetLanguage}
                  onValueChange={(value) => handleInputChange('targetLanguage', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn ngôn ngữ đích" />
                  </SelectTrigger>
                  <SelectContent>
                    {languageOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="documentType">Loại tài liệu *</Label>
                <Select
                  value={formData.documentType}
                  onValueChange={(value) => handleInputChange('documentType', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn loại tài liệu" />
                  </SelectTrigger>
                  <SelectContent>
                    {documentTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="unitType">Đơn vị tính *</Label>
                <Select
                  value={formData.unitType}
                  onValueChange={(value) => handleInputChange('unitType', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn đơn vị tính" />
                  </SelectTrigger>
                  <SelectContent>
                    {unitTypeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Pricing Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Thông tin giá cả</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="quantity">Số lượng *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => handleInputChange('quantity', parseInt(e.target.value) || 0)}
                  placeholder="Nhập số lượng"
                  required
                />
              </div>
              <div>
                <Label htmlFor="baseRate">Đơn giá cơ bản (VND) *</Label>
                <Input
                  id="baseRate"
                  type="number"
                  min="0"
                  value={formData.baseRate}
                  onChange={(e) => handleInputChange('baseRate', parseFloat(e.target.value) || 0)}
                  placeholder="Nhập đơn giá"
                  required
                />
              </div>
              <div>
                <Label htmlFor="specializationRate">Hệ số chuyên ngành</Label>
                <Input
                  id="specializationRate"
                  type="number"
                  min="1"
                  step="0.1"
                  value={formData.specializationRate}
                  onChange={(e) => handleInputChange('specializationRate', parseFloat(e.target.value) || 1)}
                  placeholder="Nhập hệ số"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="discountPercentCustomer">Chiết khấu (%)</Label>
                <Input
                  id="discountPercentCustomer"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.discountPercentCustomer}
                  onChange={(e) => handleInputChange('discountPercentCustomer', parseFloat(e.target.value) || 0)}
                  placeholder="Nhập % chiết khấu"
                />
              </div>
              <div>
                <Label htmlFor="estimatedDelivery">Ngày giao hàng dự kiến *</Label>
                <Input
                  id="estimatedDelivery"
                  type="date"
                  value={formData.estimatedDelivery}
                  onChange={(e) => handleInputChange('estimatedDelivery', e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Notarization */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="requiresNotarization"
                checked={formData.requiresNotarization}
                onCheckedChange={(checked) => handleInputChange('requiresNotarization', checked)}
              />
              <Label htmlFor="requiresNotarization">Yêu cầu công chứng</Label>
            </div>

            {formData.requiresNotarization && (
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="sealType">Loại dấu *</Label>
                  <Select
                    value={formData.sealType}
                    onValueChange={(value) => handleInputChange('sealType', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn loại dấu" />
                    </SelectTrigger>
                    <SelectContent>
                      {sealTypeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="sealFee">Phí dấu (VND)</Label>
                  <Input
                    id="sealFee"
                    type="number"
                    min="0"
                    value={formData.sealFee}
                    onChange={(e) => handleInputChange('sealFee', parseFloat(e.target.value) || 0)}
                    placeholder="Nhập phí dấu"
                  />
                </div>
                <div>
                  <Label htmlFor="copyCount">Số bản sao</Label>
                  <Input
                    id="copyCount"
                    type="number"
                    min="0"
                    value={formData.copyCount}
                    onChange={(e) => handleInputChange('copyCount', parseInt(e.target.value) || 0)}
                    placeholder="Số bản sao"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Additional Options */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="requiresInvoice"
                checked={formData.requiresInvoice}
                onCheckedChange={(checked) => handleInputChange('requiresInvoice', checked)}
              />
              <Label htmlFor="requiresInvoice">Yêu cầu hóa đơn</Label>
            </div>

            <div>
              <Label htmlFor="specialInstructions">Yêu cầu đặc biệt</Label>
              <Textarea
                id="specialInstructions"
                value={formData.specialInstructions}
                onChange={(e) => handleInputChange('specialInstructions', e.target.value)}
                placeholder="Nhập yêu cầu đặc biệt (nếu có)"
                rows={3}
              />
            </div>
          </div>

          {/* Total Calculation */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Tổng cộng</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Thành tiền:</span>
                <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(formData.quantity * formData.baseRate * formData.specializationRate)}</span>
              </div>
              {formData.discountPercentCustomer > 0 && (
                <div className="flex justify-between text-orange-600">
                  <span>Chiết khấu ({formData.discountPercentCustomer}%):</span>
                  <span>-{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format((formData.quantity * formData.baseRate * formData.specializationRate) * (formData.discountPercentCustomer / 100))}</span>
                </div>
              )}
              {formData.requiresNotarization && formData.sealFee > 0 && (
                <div className="flex justify-between">
                  <span>Phí dấu:</span>
                  <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(formData.sealFee)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-lg border-t pt-1">
                <span>Tổng cộng:</span>
                <span className="text-green-600">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(calculateTotal())}</span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Đang cập nhật...' : 'Cập nhật đơn hàng'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default OrderEditDialog;