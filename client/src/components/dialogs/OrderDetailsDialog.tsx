import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FileText, Download, Bot, Loader2 } from 'lucide-react';
import { type Order } from '@/api/orders';
import { type Document, getDocumentsByOrderId, downloadDocument, uploadDocument } from '@/api/documents';
import { translateDocument } from '@/api/translation';
import { useToast } from '@/hooks/useToast';

interface OrderDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
}

const OrderDetailsDialog: React.FC<OrderDetailsDialogProps> = ({
  open,
  onOpenChange,
  order
}) => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loadingDocuments, setLoadingDocuments] = useState(false);
  const [translatingDocs, setTranslatingDocs] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const failureReasonOptions = [
    { value: 'price_too_high', label: 'Giá quá cao' },
    { value: 'timeline_not_met', label: 'Không đạt yêu cầu thời gian' },
    { value: 'chose_competitor', label: 'Khách hàng chọn đối tác khác' },
    { value: 'project_cancelled', label: 'Dự án bị hủy' },
    { value: 'client_changed_mind', label: 'Khách hàng thay đổi ý định' },
    { value: 'other', label: 'Khác' }
  ];

  // Full language name mapping for detailed display
  const languageNameMap: { [key: string]: string } = {
    'vi': 'Tiếng Việt',
    'en': 'Tiếng Anh',
    'zh': 'Tiếng Trung',
    'ja': 'Tiếng Nhật',
    'ko': 'Tiếng Hàn',
    'fr': 'Tiếng Pháp',
    'de': 'Tiếng Đức',
    'es': 'Tiếng Tây Ban Nha',
    'ru': 'Tiếng Nga',
    'th': 'Tiếng Thái',
    'id': 'Tiếng Indonesia',
    'ms': 'Tiếng Malaysia',
    'pt': 'Tiếng Bồ Đào Nha',
    'it': 'Tiếng Ý',
    'nl': 'Tiếng Hà Lan',
    'sv': 'Tiếng Thụy Điển',
    'no': 'Tiếng Na Uy',
    'da': 'Tiếng Đan Mạch',
    'fi': 'Tiếng Phần Lan',
    'pl': 'Tiếng Ba Lan',
    'cs': 'Tiếng Séc',
    'sk': 'Tiếng Slovakia',
    'hu': 'Tiếng Hungary',
    'ro': 'Tiếng Romania',
    'bg': 'Tiếng Bulgaria',
    'hr': 'Tiếng Croatia',
    'sr': 'Tiếng Serbia',
    'sl': 'Tiếng Slovenia',
    'et': 'Tiếng Estonia',
    'lv': 'Tiếng Latvia',
    'lt': 'Tiếng Lithuania',
    'mt': 'Tiếng Malta',
    'ar': 'Tiếng Ả Rập',
    'he': 'Tiếng Hebrew',
    'tr': 'Tiếng Thổ Nhĩ Kỳ',
    'uk': 'Tiếng Ukraine',
    'be': 'Tiếng Belarus',
    'ka': 'Tiếng Georgia',
    'am': 'Tiếng Amharic',
    'sw': 'Tiếng Swahili',
    'zu': 'Tiếng Zulu',
    'af': 'Tiếng Afrikaans',
    'hi': 'Tiếng Hindi',
    'bn': 'Tiếng Bengali',
    'ur': 'Tiếng Urdu',
    'fa': 'Tiếng Ba Tư',
    'ps': 'Tiếng Pashto',
    'tg': 'Tiếng Tajik',
    'uz': 'Tiếng Uzbek',
    'kk': 'Tiếng Kazakh',
    'ky': 'Tiếng Kyrgyz',
    'mn': 'Tiếng Mông Cổ',
    'my': 'Tiếng Myanmar',
    'km': 'Tiếng Khmer',
    'lo': 'Tiếng Lào',
    'si': 'Tiếng Sinhala',
    'ta': 'Tiếng Tamil',
    'te': 'Tiếng Telugu',
    'ml': 'Tiếng Malayalam',
    'kn': 'Tiếng Kannada',
    'gu': 'Tiếng Gujarati',
    'pa': 'Tiếng Punjabi',
    'or': 'Tiếng Odia',
    'as': 'Tiếng Assamese',
    'ne': 'Tiếng Nepal',
    'dz': 'Tiếng Dzongkha'
  };

  // Fetch documents when order changes
  useEffect(() => {
    if (order && open) {
      fetchDocuments();
    }
  }, [order, open]);

  const fetchDocuments = async () => {
    if (!order) return;

    try {
      setLoadingDocuments(true);
      console.log('[ORDER_DETAILS] Fetching documents for order:', order._id);
      const response = await getDocumentsByOrderId(order._id);

      if (response.success) {
        setDocuments(response.documents || []);
        console.log('[ORDER_DETAILS] Documents loaded:', response.documents?.length || 0);
      } else {
        console.error('[ORDER_DETAILS] Failed to fetch documents:', response);
        toast({
          variant: "destructive",
          title: "Lỗi",
          description: "Không thể tải danh sách tài liệu"
        });
      }
    } catch (error) {
      console.error('[ORDER_DETAILS] Error fetching documents:', error);
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Không thể tải danh sách tài liệu"
      });
    } finally {
      setLoadingDocuments(false);
    }
  };

  const handleDownloadDocument = async (doc: Document) => {
    try {
      console.log('[ORDER_DETAILS] Downloading document:', doc._id);
      const response = await downloadDocument(doc._id);

      // Create blob URL and trigger download
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const link = window.document.createElement('a'); // Fixed: use window.document instead of document
      link.href = url;
      link.download = doc.originalName;
      window.document.body.appendChild(link); // Fixed: use window.document instead of document
      link.click();
      window.document.body.removeChild(link); // Fixed: use window.document instead of document
      window.URL.revokeObjectURL(url);

      toast({
        title: "Thành công",
        description: `Đã tải xuống ${doc.originalName}`,
      });
    } catch (error) {
      console.error('[ORDER_DETAILS] Error downloading document:', error);
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Không thể tải xuống tài liệu"
      });
    }
  };

  const handleTranslateWithAI = async (doc: Document) => {
    if (!order) return;

    try {
      setTranslatingDocs(prev => new Set(prev).add(doc._id));
      console.log('[ORDER_DETAILS] Starting AI translation for document:', doc._id);

      // First, download the document to get the file
      const downloadResponse = await downloadDocument(doc._id);
      const blob = new Blob([downloadResponse.data]);
      const file = new File([blob], doc.originalName, { type: doc.fileType });

      // Convert language codes to supported format
      const sourceLanguage = order.sourceLanguage.toLowerCase().substring(0, 2);
      const targetLanguage = order.targetLanguage.toLowerCase().substring(0, 2);

      console.log('[ORDER_DETAILS] Translating from', sourceLanguage, 'to', targetLanguage);

      // Translate the document
      const translationResponse = await translateDocument({
        file,
        sourceLanguage,
        targetLanguage
      });

      if (translationResponse.success && translationResponse.translatedFileBlob) {
        // Determine the correct MIME type based on the original file
        let mimeType = doc.fileType;
        if (!mimeType || mimeType === 'application/octet-stream') {
          // Fallback based on file extension
          const extension = doc.originalName.split('.').pop()?.toLowerCase();
          switch (extension) {
            case 'pdf':
              mimeType = 'application/pdf';
              break;
            case 'docx':
              mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
              break;
            case 'doc':
              mimeType = 'application/msword';
              break;
            case 'txt':
              mimeType = 'text/plain';
              break;
            default:
              mimeType = 'application/octet-stream';
          }
        }

        console.log('[ORDER_DETAILS] Using MIME type for translated file:', mimeType);

        // Create a new file from the translated blob with proper MIME type
        const translatedFile = new File(
          [translationResponse.translatedFileBlob],
          translationResponse.fileName,
          { type: mimeType }
        );

        console.log('[ORDER_DETAILS] Created translated file:', {
          name: translatedFile.name,
          type: translatedFile.type,
          size: translatedFile.size
        });

        // Upload the translated document
        const formData = new FormData();
        formData.append('file', translatedFile);
        formData.append('orderId', order._id);
        formData.append('clientId', order.clientId);
        formData.append('documentType', 'translated');
        formData.append('tags', 'ai-translated,auto-generated');

        console.log('[ORDER_DETAILS] Uploading translated document...');
        await uploadDocument(formData);

        // Refresh the documents list
        await fetchDocuments();

        toast({
          title: "Thành công",
          description: "Tài liệu đã được dịch bằng AI và tải lên thành công"
        });
      }
    } catch (error) {
      console.error('[ORDER_DETAILS] Error translating document:', error);
      toast({
        variant: "destructive",
        title: "Lỗi",
        description: error instanceof Error ? error.message : "Không thể dịch tài liệu bằng AI"
      });
    } finally {
      setTranslatingDocs(prev => {
        const newSet = new Set(prev);
        newSet.delete(doc._id);
        return newSet;
      });
    }
  };

  // Helper function to get full language name
  const getLanguageName = (languageKey: string): string => {
    return languageNameMap[languageKey?.toLowerCase()] || languageKey || 'N/A';
  };

  // Helper function to format language pair for detailed display (full names)
  const formatLanguagePairFull = (sourceLanguage: string, targetLanguage: string): string => {
    const sourceName = getLanguageName(sourceLanguage);
    const targetName = getLanguageName(targetLanguage);
    return `${sourceName} → ${targetName}`;
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'new': { variant: 'secondary' as const, label: 'Mới' },
      'quoted': { variant: 'outline' as const, label: 'Đã báo giá' },
      'awaiting_payment': { variant: 'default' as const, label: 'Chờ thanh toán' },
      'paid': { variant: 'secondary' as const, label: 'Đã thanh toán' },
      'in_progress': { variant: 'default' as const, label: 'Đang thực hiện' },
      'completed': { variant: 'secondary' as const, label: 'Hoàn thành' },
      'delivered': { variant: 'default' as const, label: 'Đã giao' },
      'archived': { variant: 'outline' as const, label: 'Lưu trữ' },
      'lost': { variant: 'destructive' as const, label: 'Thất bại' },
      'cancelled': { variant: 'destructive' as const, label: 'Đã hủy' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || { variant: 'outline' as const, label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getDocumentTypeBadge = (type: string) => {
    const typeConfig = {
      'source': { variant: 'default' as const, label: 'Nguồn' },
      'translated': { variant: 'secondary' as const, label: 'Đã dịch' },
      'final': { variant: 'default' as const, label: 'Hoàn thiện' },
      'reference': { variant: 'outline' as const, label: 'Tham khảo' }
    };

    const config = typeConfig[type as keyof typeof typeConfig] || { variant: 'outline' as const, label: type };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Chi tiết đơn hàng #{order._id.slice(-6).toUpperCase()}</DialogTitle>
          <DialogDescription>
            Thông tin chi tiết về đơn hàng dịch thuật
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Client Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="font-semibold">Thông tin khách hàng</Label>
              <div className="mt-2 space-y-1">
                <p><strong>Tên:</strong> {order.clientName}</p>
                <p><strong>Email:</strong> {order.clientEmail}</p>
              </div>
            </div>
            <div>
              <Label className="font-semibold">Trạng thái đơn hàng</Label>
              <div className="mt-2">
                {getStatusBadge(order.status)}
              </div>
            </div>
          </div>

          {/* Translation Details */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="font-semibold">Thông tin dịch thuật</Label>
              <div className="mt-2 space-y-1">
                <p><strong>Ngôn ngữ:</strong> {formatLanguagePairFull(order.sourceLanguage, order.targetLanguage)}</p>
                <p><strong>Loại tài liệu:</strong> {order.documentType}</p>
                <p><strong>Đơn vị tính:</strong> {order.unitType}</p>
                <p><strong>Số lượng:</strong> {order.quantity}</p>
              </div>
            </div>
            <div>
              <Label className="font-semibold">Thời gian</Label>
              <div className="mt-2 space-y-1">
                <p><strong>Ngày tạo:</strong> {formatDate(order.createdAt)}</p>
                <p><strong>Hạn giao:</strong> {formatDate(order.estimatedDelivery)}</p>
                {order.actualDelivery && (
                  <p><strong>Ngày giao thực tế:</strong> {formatDate(order.actualDelivery)}</p>
                )}
              </div>
            </div>
          </div>

          {/* Pricing Information */}
          <div>
            <Label className="font-semibold">Thông tin giá cả</Label>
            <div className="mt-2 grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p><strong>Đơn giá cơ bản:</strong> {formatCurrency(order.baseRate)}</p>
                <p><strong>Hệ số chuyên ngành:</strong> {order.specializationRate}</p>
                {order.discountPercentCustomer > 0 && (
                  <p><strong>Chiết khấu:</strong> {order.discountPercentCustomer}%</p>
                )}
              </div>
              <div className="space-y-1">
                <p><strong>Tổng tiền:</strong> {formatCurrency(order.pricing?.customer?.total || order.totalPrice || 0)}</p>
                {order.requiresInvoice && (
                  <p><strong>Yêu cầu hóa đơn:</strong> Có</p>
                )}
              </div>
            </div>
          </div>

          {/* Notarization Information */}
          {order.requiresNotarization && (
            <div>
              <Label className="font-semibold">Thông tin công chứng</Label>
              <div className="mt-2 space-y-1">
                <p><strong>Loại dấu:</strong> {order.sealType}</p>
                <p><strong>Phí dấu:</strong> {formatCurrency(order.sealFee)}</p>
                {order.copyCount > 0 && (
                  <p><strong>Số bản sao:</strong> {order.copyCount}</p>
                )}
              </div>
            </div>
          )}

          {/* Documents Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Tài liệu đính kèm
                {loadingDocuments && <Loader2 className="h-4 w-4 animate-spin" />}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingDocuments ? (
                <div className="text-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                  <p className="mt-2 text-sm text-gray-500">Đang tải tài liệu...</p>
                </div>
              ) : documents.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tên tài liệu</TableHead>
                      <TableHead>Loại</TableHead>
                      <TableHead>Kích thước</TableHead>
                      <TableHead>Ngày tải lên</TableHead>
                      <TableHead>Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents.map((doc) => (
                      <TableRow key={doc._id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-gray-500" />
                            <div>
                              <div className="font-medium">{doc.originalName}</div>
                              <div className="text-sm text-gray-500">{doc.fileName}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {getDocumentTypeBadge(doc.documentType)}
                        </TableCell>
                        <TableCell>{formatFileSize(doc.fileSize)}</TableCell>
                        <TableCell>
                          {formatDate(doc.uploadedAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDownloadDocument(doc)}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            {doc.documentType === 'source' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleTranslateWithAI(doc)}
                                disabled={translatingDocs.has(doc._id)}
                              >
                                {translatingDocs.has(doc._id) ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Bot className="h-4 w-4" />
                                )}
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Chưa có tài liệu nào được tải lên cho đơn hàng này</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Failure Information */}
          {(order.status === 'lost' || order.status === 'cancelled') && order.failureReason && (
            <div>
              <Label className="font-semibold">Thông tin thất bại</Label>
              <div className="mt-2 space-y-1">
                <p><strong>Lý do:</strong> {failureReasonOptions.find(r => r.value === order.failureReason)?.label}</p>
                {order.failureNote && (
                  <p><strong>Ghi chú:</strong> {order.failureNote}</p>
                )}
                {order.failureUpdatedAt && (
                  <p><strong>Thời gian cập nhật:</strong> {formatDate(order.failureUpdatedAt)}</p>
                )}
              </div>
            </div>
          )}

          {/* Special Instructions */}
          {order.specialInstructions && (
            <div>
              <Label className="font-semibold">Yêu cầu đặc biệt</Label>
              <div className="mt-2">
                <p>{order.specialInstructions}</p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OrderDetailsDialog;