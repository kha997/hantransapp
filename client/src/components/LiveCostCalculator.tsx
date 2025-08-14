import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface LiveCostParams {
  unitType: 'Page' | 'Set' | 'Word';
  quantity: number;
  baseRate: number;
  specializationRate: number;
  sealType: 'Company' | 'VPCC' | 'Justice' | 'None';
  sealFee: number;
  copyCount: number;
  printingFeePerCopy: number;
  urgencyRate: number; // Percentage (0-100)
  vatRate: number; // Percentage (0-100)
  requiresInvoice: boolean;
  requiresNotarization: boolean;
  requiresUrgent: boolean;
  onUrgencyRateChange?: (rate: number) => void;
  onVatRateChange?: (rate: number) => void;
}

interface LiveCostCalculatorProps extends LiveCostParams {}

export const LiveCostCalculator: React.FC<LiveCostCalculatorProps> = (props) => {
  const {
    unitType,
    quantity,
    baseRate,
    specializationRate,
    sealType,
    sealFee,
    copyCount,
    printingFeePerCopy,
    urgencyRate,
    vatRate,
    requiresInvoice,
    requiresNotarization,
    requiresUrgent,
    onUrgencyRateChange,
    onVatRateChange
  } = props;

  // Calculate individual costs
  const translationFee = quantity * baseRate * specializationRate;
  
  const printingFee = copyCount > 0 ? copyCount * printingFeePerCopy : 0;
  
  const notarizationFee = requiresNotarization && sealType !== 'None' ? 
    (sealType === 'Company' ? sealFee : sealFee * (1 + copyCount)) : 0;
  
  const urgencyFee = requiresUrgent ? translationFee * (urgencyRate / 100) : 0;
  
  const subtotal = translationFee + printingFee + notarizationFee + urgencyFee;
  
  const vatAmount = requiresInvoice ? subtotal * (vatRate / 100) : 0;
  
  const grandTotal = subtotal + vatAmount;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const handleUrgencyRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newRate = parseFloat(e.target.value) || 0;
    if (onUrgencyRateChange) {
      onUrgencyRateChange(newRate);
    }
  };

  const handleVatRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newRate = parseFloat(e.target.value) || 0;
    if (onVatRateChange) {
      onVatRateChange(newRate);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-blue-600">
          Bảng tính Chi phí Động
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Translation Fee - Always shown */}
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <div className="text-sm">
            <div className="font-medium">Phí dịch thuật cơ bản</div>
            <div className="text-gray-500 text-xs">
              {quantity} {unitType.toLowerCase()} × {formatCurrency(baseRate)} × {specializationRate}
            </div>
          </div>
          <div className="font-medium text-right">
            {formatCurrency(translationFee)}
          </div>
        </div>

        {/* Printing Fee - Only shown when copyCount > 0 */}
        {copyCount > 0 && (
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <div className="text-sm">
              <div className="font-medium">Phí in ấn bản sao</div>
              <div className="text-gray-500 text-xs">
                {copyCount} bản × {formatCurrency(printingFeePerCopy)}
              </div>
            </div>
            <div className="font-medium text-right">
              {formatCurrency(printingFee)}
            </div>
          </div>
        )}

        {/* Notarization Fee - Only shown when requiresNotarization is true */}
        {requiresNotarization && sealType !== 'None' && (
          <div className="flex justify-between items-center py-2 border-b border-gray-100">
            <div className="text-sm">
              <div className="font-medium">Phí Công chứng</div>
              <div className="text-gray-500 text-xs">
                {sealType === 'Company' 
                  ? `Dấu ${sealType}: ${formatCurrency(sealFee)}`
                  : `Dấu ${sealType}: ${formatCurrency(sealFee)} × ${1 + copyCount} bản`
                }
              </div>
            </div>
            <div className="font-medium text-right">
              {formatCurrency(notarizationFee)}
            </div>
          </div>
        )}

        {/* Urgency Fee - Only shown when requiresUrgent is true */}
        {requiresUrgent && (
          <div className="py-2 border-b border-gray-100">
            <div className="flex justify-between items-center mb-2">
              <div className="text-sm">
                <div className="font-medium">Phụ phí dịch gấp</div>
                <div className="text-gray-500 text-xs">
                  {formatCurrency(translationFee)} × {urgencyRate}%
                </div>
              </div>
              <div className="font-medium text-right">
                {formatCurrency(urgencyFee)}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Label htmlFor="urgencyRateInput" className="text-xs text-gray-600">
                Tỉ lệ %:
              </Label>
              <Input
                id="urgencyRateInput"
                type="number"
                min="0"
                max="100"
                step="1"
                value={urgencyRate}
                onChange={handleUrgencyRateChange}
                className="w-16 h-6 text-xs"
              />
              <span className="text-xs text-gray-500">%</span>
            </div>
          </div>
        )}

        {/* VAT - Only shown when requiresInvoice is true */}
        {requiresInvoice && (
          <div className="py-2 border-b border-gray-100">
            <div className="flex justify-between items-center mb-2">
              <div className="text-sm">
                <div className="font-medium">Thuế VAT</div>
                <div className="text-gray-500 text-xs">
                  {formatCurrency(subtotal)} × {vatRate}%
                </div>
              </div>
              <div className="font-medium text-right">
                {formatCurrency(vatAmount)}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Label htmlFor="vatRateInput" className="text-xs text-gray-600">
                Tỉ lệ %:
              </Label>
              <Input
                id="vatRateInput"
                type="number"
                min="0"
                max="100"
                step="1"
                value={vatRate}
                onChange={handleVatRateChange}
                className="w-16 h-6 text-xs"
              />
              <span className="text-xs text-gray-500">%</span>
            </div>
          </div>
        )}

        {/* Grand Total - Always shown */}
        <div className="flex justify-between items-center py-3 border-t-2 border-blue-200 bg-blue-50 rounded-md px-3">
          <div className="font-bold text-blue-800">TỔNG CỘNG</div>
          <div className="font-bold text-lg text-blue-800">
            {formatCurrency(grandTotal)}
          </div>
        </div>

        {/* Summary breakdown for transparency */}
        <div className="text-xs text-gray-500 space-y-1 pt-2 border-t border-gray-100">
          <div>Subtotal: {formatCurrency(subtotal)}</div>
          {vatAmount > 0 && <div>VAT: {formatCurrency(vatAmount)}</div>}
          <div className="font-medium">Total: {formatCurrency(grandTotal)}</div>
        </div>
      </CardContent>
    </Card>
  );
};