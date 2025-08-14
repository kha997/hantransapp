import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/useToast';
import { createVietnameseOrder, type CreateVietnameseOrderRequest } from '@/api/orders';
import { LiveCostCalculator } from '@/components/LiveCostCalculator';
import CustomerSearch from '@/components/CustomerSearch';
import { type Customer } from '@/api/customers';
import { Upload, X, FileText } from 'lucide-react';

interface OrderCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOrderCreated: () => void;
}

const OrderCreateDialog: React.FC<OrderCreateDialogProps> = ({
  open,
  onOpenChange,
  onOrderCreated
}) => {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    sourceLanguage: '',
    targetLanguage: '',
    customSourceLanguage: '',
    customTargetLanguage: '',
    documentType: '',
    customDocumentType: '',
    unitType: 'Page' as 'Page' | 'Set' | 'Word',
    quantity: 1,
    baseRate: 0,
    contractorBaseRate: 0,
    specializationRate: 1,

    // Additional options with checkboxes
    requiresUrgent: false,
    urgencyRate: 30, // Default 30%
    requiresInvoice: false,
    vatRate: 10, // Default 10%
    requiresNotarization: false,
    sealType: 'None' as 'Company' | 'VPCC' | 'Justice' | 'None',
    sealFee: 0,
    copyCount: 0,
    printingFeePerCopy: 5000, // Default printing fee per copy

    specialInstructions: '',
    estimatedDelivery: ''
  });
  const [loading, setLoading] = useState(false);
  const [showCustomSourceLanguage, setShowCustomSourceLanguage] = useState(false);
  const [showCustomTargetLanguage, setShowCustomTargetLanguage] = useState(false);
  const [showCustomDocumentType, setShowCustomDocumentType] = useState(false);
  const { toast } = useToast();

  const languageOptions = [
    { value: 'vi', label: 'Tiếng Việt' },
    { value: 'en', label: 'Tiếng Anh' },
    { value: 'zh', label: 'Tiếng Trung' },
    { value: 'ja', label: 'Tiếng Nhật' },
    { value: 'ko', label: 'Tiếng Hàn' },
    { value: 'fr', label: 'Tiếng Pháp' },
    { value: 'de', label: 'Tiếng Đức' },
    { value: 'es', label: 'Tiếng Tây Ban Nha' },
    { value: 'it', label: 'Tiếng Ý' },
    { value: 'ru', label: 'Tiếng Nga' },
    { value: 'th', label: 'Tiếng Thái' },
    { value: 'other', label: 'Khác...' }
  ];

  const documentTypeOptions = [
    { value: 'legal', label: 'Pháp lý' },
    { value: 'medical', label: 'Y tế' },
    { value: 'technical', label: 'Kỹ thuật' },
    { value: 'business', label: 'Kinh doanh' },
    { value: 'academic', label: 'Học thuật' },
    { value: 'personal', label: 'Cá nhân' },
    { value: 'other', label: 'Khác...' }
  ];

  const unitTypeOptions = [
    { value: 'Page', label: 'Trang' },
    { value: 'Set', label: 'Bộ' },
    { value: 'Word', label: 'Từ' }
  ];

  const sealTypeOptions = [
    { value: 'None', label: 'Không có' },
    { value: 'Company', label: 'Dấu công ty' },
    { value: 'VPCC', label: 'Dấu VPCC' },
    { value: 'Justice', label: 'Dấu Tư pháp' }
  ];

  useEffect(() => {
    if (open) {
      // Reset form when dialog opens
      setSelectedCustomer(null);
      setSelectedFiles([]);
      setFormData({
        sourceLanguage: '',
        targetLanguage: '',
        customSourceLanguage: '',
        customTargetLanguage: '',
        documentType: '',
        customDocumentType: '',
        unitType: 'Page',
        quantity: 1,
        baseRate: 0,
        contractorBaseRate: 0,
        specializationRate: 1,
        requiresUrgent: false,
        urgencyRate: 30,
        requiresInvoice: false,
        vatRate: 10,
        requiresNotarization: false,
        sealType: 'None',
        sealFee: 0,
        copyCount: 0,
        printingFeePerCopy: 5000,
        specialInstructions: '',
        estimatedDelivery: ''
      });
      setShowCustomSourceLanguage(false);
      setShowCustomTargetLanguage(false);
      setShowCustomDocumentType(false);
    }
  }, [open]);

  const handleInputChange = (field: string, value: any) => {
    console.log('[ORDER_CREATE_DIALOG] Field changed:', field, value);
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCustomerSelected = (customer: Customer | null) => {
    console.log('[ORDER_CREATE_DIALOG] handleCustomerSelected called');
    console.log('[ORDER_CREATE_DIALOG] Received customer:', customer);
    setSelectedCustomer(customer);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    console.log('[ORDER_CREATE_DIALOG] Files selected:', files.length);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    console.log('[ORDER_CREATE_DIALOG] Removing file at index:', index);
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSourceLanguageChange = (value: string) => {
    if (value === 'other') {
      setShowCustomSourceLanguage(true);
      handleInputChange('sourceLanguage', '');
    } else {
      setShowCustomSourceLanguage(false);
      handleInputChange('sourceLanguage', value);
      handleInputChange('customSourceLanguage', '');
    }
  };

  const handleTargetLanguageChange = (value: string) => {
    if (value === 'other') {
      setShowCustomTargetLanguage(true);
      handleInputChange('targetLanguage', '');
    } else {
      setShowCustomTargetLanguage(false);
      handleInputChange('targetLanguage', value);
      handleInputChange('customTargetLanguage', '');
    }
  };

  const handleDocumentTypeChange = (value: string) => {
    if (value === 'other') {
      setShowCustomDocumentType(true);
      handleInputChange('documentType', '');
    } else {
      setShowCustomDocumentType(false);
      handleInputChange('documentType', value);
      handleInputChange('customDocumentType', '');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCustomer) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng chọn hoặc tạo khách hàng"
      });
      return;
    }

    const sourceLanguage = formData.sourceLanguage || formData.customSourceLanguage;
    const targetLanguage = formData.targetLanguage || formData.customTargetLanguage;
    const documentType = formData.documentType || formData.customDocumentType;

    if (!sourceLanguage || !targetLanguage) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng chọn ngôn ngữ nguồn và đích"
      });
      return;
    }

    if (sourceLanguage === targetLanguage) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Ngôn ngữ nguồn và đích không thể giống nhau"
      });
      return;
    }

    if (!documentType) {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng chọn loại tài liệu"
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

    if (formData.requiresNotarization && formData.sealType === 'None') {
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: "Vui lòng chọn loại dấu khi yêu cầu công chứng"
      });
      return;
    }

    try {
      setLoading(true);

      // Create FormData for file upload
      const formDataToSend = new FormData();

      // Add order data
      const orderData = {
        clientName: selectedCustomer.name,
        clientEmail: selectedCustomer.email,
        sourceLanguage: sourceLanguage,
        targetLanguage: targetLanguage,
        documentType: documentType,
        unitType: formData.unitType,
        quantity: formData.quantity,
        baseRate: formData.baseRate,
        contractorBaseRate: formData.contractorBaseRate,
        specializationRate: formData.specializationRate,
        sealType: formData.requiresNotarization ? formData.sealType : 'None',
        sealFee: formData.requiresNotarization ? formData.sealFee : 0,
        copyCount: formData.requiresNotarization ? formData.copyCount : 0,
        urgencyRate: formData.requiresUrgent ? formData.urgencyRate / 100 : 0,
        discountRate: 0,
        vatRate: formData.requiresInvoice ? formData.vatRate / 100 : 0,
        requiresInvoice: formData.requiresInvoice,
        specialInstructions: formData.specialInstructions,
        estimatedDelivery: new Date(formData.estimatedDelivery).toISOString()
      };

      // Append order data
      Object.keys(orderData).forEach(key => {
        formDataToSend.append(key, (orderData as any)[key]);
      });

      // Add files
      selectedFiles.forEach((file) => {
        formDataToSend.append('files', file);
      });

      const response = await createVietnameseOrder(formDataToSend);

      if (response.success) {
        toast({
          title: "Thành công",
          description: "Đơn hàng đã được tạo thành công"
        });

        onOrderCreated();
        onOpenChange(false);
      }
    } catch (error) {
      console.error("Order creation error:", error);
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Không thể tạo đơn hàng"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tạo đơn hàng mới</DialogTitle>
          <DialogDescription>
            Nhập thông tin để tạo đơn hàng dịch thuật mới
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Customer Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin khách hàng</CardTitle>
                </CardHeader>
                <CardContent>
                  <CustomerSearch
                    onCustomerSelected={handleCustomerSelected}
                    required={true}
                  />
                  {selectedCustomer && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                      <div className="flex items-center space-x-2">
                        <div className="text-sm">
                          <div className="font-medium text-green-800">{selectedCustomer.name}</div>
                          <div className="text-green-600">{selectedCustomer.email}</div>
                          {selectedCustomer.phone && (
                            <div className="text-green-600">{selectedCustomer.phone}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* File Upload Section */}
              <Card>
                <CardHeader>
                  <CardTitle>Tài liệu đính kèm</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                    <div className="text-center">
                      <Upload className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="mt-4">
                        <Label htmlFor="file-upload" className="cursor-pointer">
                          <span className="mt-2 block text-sm font-medium text-gray-900">
                            Chọn tài liệu để tải lên
                          </span>
                          <span className="mt-1 block text-xs text-gray-500">
                            PDF, DOC, DOCX, TXT, JPG, PNG (tối đa 10MB mỗi file)
                          </span>
                        </Label>
                        <Input
                          id="file-upload"
                          type="file"
                          multiple
                          accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Display selected files */}
                  {selectedFiles.length > 0 && (
                    <div className="space-y-2">
                      <Label>Tài liệu đã chọn:</Label>
                      {selectedFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                          <div className="flex items-center space-x-2">
                            <FileText className="h-4 w-4 text-gray-500" />
                            <span className="text-sm text-gray-700">{file.name}</span>
                            <span className="text-xs text-gray-500">
                              ({(file.size / 1024 / 1024).toFixed(2)} MB)
                            </span>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Translation Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin dịch thuật</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="sourceLanguage">Ngôn ngữ nguồn *</Label>
                      <Select
                        value={formData.sourceLanguage}
                        onValueChange={handleSourceLanguageChange}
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
                      {showCustomSourceLanguage && (
                        <Input
                          className="mt-2"
                          value={formData.customSourceLanguage}
                          onChange={(e) => handleInputChange('customSourceLanguage', e.target.value)}
                          placeholder="Nhập ngôn ngữ nguồn"
                        />
                      )}
                    </div>
                    <div>
                      <Label htmlFor="targetLanguage">Ngôn ngữ đích *</Label>
                      <Select
                        value={formData.targetLanguage}
                        onValueChange={handleTargetLanguageChange}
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
                      {showCustomTargetLanguage && (
                        <Input
                          className="mt-2"
                          value={formData.customTargetLanguage}
                          onChange={(e) => handleInputChange('customTargetLanguage', e.target.value)}
                          placeholder="Nhập ngôn ngữ đích"
                        />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="documentType">Loại tài liệu *</Label>
                      <Select
                        value={formData.documentType}
                        onValueChange={handleDocumentTypeChange}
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
                      {showCustomDocumentType && (
                        <Input
                          className="mt-2"
                          value={formData.customDocumentType}
                          onChange={(e) => handleInputChange('customDocumentType', e.target.value)}
                          placeholder="Nhập loại tài liệu"
                        />
                      )}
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
                </CardContent>
              </Card>

              {/* Pricing Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Thông tin giá cả</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="quantity">Số lượng *</Label>
                      <Input
                        id="quantity"
                        type="number"
                        min="1"
                        value={formData.quantity}
                        onChange={(e) => handleInputChange('quantity', parseInt(e.target.value) || 1)}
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
                </CardContent>
              </Card>

              {/* Additional Options */}
              <Card>
                <CardHeader>
                  <CardTitle>Tùy chọn thêm</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Urgent Delivery */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="requiresUrgent"
                      checked={formData.requiresUrgent}
                      onCheckedChange={(checked) => handleInputChange('requiresUrgent', checked)}
                    />
                    <Label htmlFor="requiresUrgent">Yêu cầu dịch gấp</Label>
                  </div>
                  {formData.requiresUrgent && (
                    <div className="ml-6">
                      <Label htmlFor="urgencyRate">Phụ phí gấp (%)</Label>
                      <Input
                        id="urgencyRate"
                        type="number"
                        min="0"
                        max="100"
                        value={formData.urgencyRate}
                        onChange={(e) => handleInputChange('urgencyRate', parseFloat(e.target.value) || 30)}
                        placeholder="Nhập % phụ phí"
                      />
                    </div>
                  )}

                  {/* VAT Invoice */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="requiresInvoice"
                      checked={formData.requiresInvoice}
                      onCheckedChange={(checked) => handleInputChange('requiresInvoice', checked)}
                    />
                    <Label htmlFor="requiresInvoice">Yêu cầu xuất hóa đơn (VAT)</Label>
                  </div>
                  {formData.requiresInvoice && (
                    <div className="ml-6">
                      <Label htmlFor="vatRate">Thuế VAT (%)</Label>
                      <Input
                        id="vatRate"
                        type="number"
                        min="0"
                        max="100"
                        value={formData.vatRate}
                        onChange={(e) => handleInputChange('vatRate', parseFloat(e.target.value) || 10)}
                        placeholder="Nhập % thuế VAT"
                      />
                    </div>
                  )}

                  {/* Notarization */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="requiresNotarization"
                      checked={formData.requiresNotarization}
                      onCheckedChange={(checked) => handleInputChange('requiresNotarization', checked)}
                    />
                    <Label htmlFor="requiresNotarization">Yêu cầu công chứng</Label>
                  </div>
                  {formData.requiresNotarization && (
                    <div className="ml-6 space-y-4">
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
                      <div className="grid grid-cols-2 gap-4">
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
                            placeholder="Nhập số bản sao"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Special Instructions */}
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
                </CardContent>
              </Card>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Hủy
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Đang tạo...' : 'Tạo đơn hàng'}
                </Button>
              </DialogFooter>
            </form>
          </div>

          {/* Right Column - Live Cost Calculator */}
          <div className="lg:col-span-1">
            <LiveCostCalculator
              unitType={formData.unitType}
              quantity={formData.quantity}
              baseRate={formData.baseRate}
              specializationRate={formData.specializationRate}
              sealType={formData.requiresNotarization ? formData.sealType : 'None'}
              sealFee={formData.requiresNotarization ? formData.sealFee : 0}
              copyCount={formData.requiresNotarization ? formData.copyCount : 0}
              printingFeePerCopy={formData.printingFeePerCopy}
              urgencyRate={formData.requiresUrgent ? formData.urgencyRate : 0}
              vatRate={formData.requiresInvoice ? formData.vatRate : 0}
              requiresInvoice={formData.requiresInvoice}
              requiresNotarization={formData.requiresNotarization}
              requiresUrgent={formData.requiresUrgent}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderCreateDialog;