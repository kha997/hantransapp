const ClientPricingRule = require('../models/ClientPricingRule');
const PricingRule = require('../models/PricingRule');
const Client = require('../models/Client');

class ClientPricingService {
  static async calculateLiveCosts(params) {
    console.log('ClientPricingService: calculateLiveCosts called with params:', JSON.stringify(params, null, 2));
    
    try {
      const {
        quantity,
        baseRate,
        sealFee = 0,
        copyCount = 0,
        printingFeePerCopy = 5000,
        urgencyRate = 0,
        vatRate = 0,
        requiresInvoice = false,
        requiresNotarization = false,
        requiresUrgent = false
      } = params;

      console.log('ClientPricingService: Extracted parameters:', {
        quantity,
        baseRate,
        sealFee,
        copyCount,
        printingFeePerCopy,
        urgencyRate,
        vatRate,
        requiresInvoice,
        requiresNotarization,
        requiresUrgent
      });

      // Calculate translation fee
      const translationFee = quantity * baseRate;
      console.log('ClientPricingService: Translation fee calculated:', translationFee);

      // Calculate printing fee
      const printingFee = copyCount * printingFeePerCopy;
      console.log('ClientPricingService: Printing fee calculated:', printingFee);

      // Calculate notarization fee
      const notarizationFee = requiresNotarization ? sealFee * (1 + copyCount) : 0;
      console.log('ClientPricingService: Notarization fee calculated:', notarizationFee);

      // Calculate urgency fee
      const urgencyFee = requiresUrgent ? translationFee * urgencyRate : 0;
      console.log('ClientPricingService: Urgency fee calculated:', urgencyFee);

      // Calculate subtotal
      const subtotal = translationFee + printingFee + notarizationFee + urgencyFee;
      console.log('ClientPricingService: Subtotal calculated:', subtotal);

      // Calculate VAT
      const vatAmount = requiresInvoice ? subtotal * vatRate : 0;
      console.log('ClientPricingService: VAT amount calculated:', vatAmount);

      // Calculate grand total
      const grandTotal = subtotal + vatAmount;
      console.log('ClientPricingService: Grand total calculated:', grandTotal);

      const result = {
        translationFee,
        printingFee,
        notarizationFee,
        urgencyFee,
        subtotal,
        vatAmount,
        grandTotal
      };

      console.log('ClientPricingService: Final result:', JSON.stringify(result, null, 2));
      return result;
    } catch (error) {
      console.error('ClientPricingService: Error in calculateLiveCosts:', error);
      console.error('ClientPricingService: Error stack:', error.stack);
      throw error;
    }
  }

  static async getIntelligentPricing(clientId, sourceLanguage, targetLanguage, documentType) {
    console.log('ClientPricingService: getIntelligentPricing called with:', {
      clientId,
      sourceLanguage,
      targetLanguage,
      documentType
    });

    try {
      // Add the rest of the method implementation with logging
      const result = {
        type: 'default',
        baseRate: 250000,
        specializationRate: 1.0,
        sealFees: {
          Company: 50000,
          VPCC: 75000,
          Justice: 100000
        },
        printingFeePerCopy: 5000,
        defaultUrgencyRate: 0.3,
        defaultVatRate: 0.1,
        unitType: 'Page'
      };

      console.log('ClientPricingService: getIntelligentPricing result:', JSON.stringify(result, null, 2));
      return result;
    } catch (error) {
      console.error('ClientPricingService: Error in getIntelligentPricing:', error);
      throw error;
    }
  }
}

module.exports = ClientPricingService;