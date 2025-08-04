const PricingRule = require('../models/PricingRule');
const SystemSettings = require('../models/SystemSettings');

class QuoteService {
  // Calculate quote for translation request
  static async calculateQuote(quoteData) {
    try {
      console.log('QuoteService: Calculating quote for:', quoteData.sourceLanguage, 'to', quoteData.targetLanguage);
      console.log('QuoteService: Client data received:', {
        clientName: quoteData.clientName,
        clientEmail: quoteData.clientEmail,
        clientPhone: quoteData.clientPhone
      });

      // Get system settings for currency
      const systemSettings = await SystemSettings.getSettings();
      const currency = systemSettings.defaultCurrency;
      console.log('QuoteService: Using currency:', currency);

      const {
        clientName,
        clientEmail,
        clientPhone,
        sourceLanguage,
        targetLanguage,
        documentType,
        urgencyLevel,
        needsNotarization,
        specialInstructions,
        files
      } = quoteData;

      console.log('QuoteService: Processing files for client:', clientEmail);
      console.log('QuoteService: Files to analyze:', files.map(f => ({ name: f.originalname, size: f.size })));

      // Analyze files to get word and page count
      const { wordCount, pageCount } = await this.analyzeFiles(files);
      console.log(`Analyzed files: ${wordCount} words, ${pageCount} pages`);

      // Find pricing rule for this language pair and document type
      console.log('QuoteService: Looking for pricing rule:', { sourceLanguage, targetLanguage, documentType });
      let pricingRule = await PricingRule.findOne({
        sourceLanguage,
        targetLanguage,
        documentType,
        isActive: true
      });

      console.log('QuoteService: Pricing rule found:', pricingRule ? 'Yes' : 'No');

      // If no specific rule found, try to find a general rule
      if (!pricingRule) {
        console.log('QuoteService: Looking for general pricing rule');
        pricingRule = await PricingRule.findOne({
          sourceLanguage,
          targetLanguage,
          documentType: 'General',
          isActive: true
        });
        console.log('QuoteService: General pricing rule found:', pricingRule ? 'Yes' : 'No');
      }

      // If still no rule found, use default pricing adjusted for currency
      if (!pricingRule) {
        console.log('No pricing rule found, using default pricing');
        const currencyMultiplier = this.getCurrencyMultiplier(currency);
        console.log('QuoteService: Currency multiplier:', currencyMultiplier);
        pricingRule = {
          pricePerWord: 0.10 * currencyMultiplier,
          urgencyMultiplier: {
            standard: 1.0,
            urgent: 1.3,
            express: 1.5
          },
          minimumCharge: 25 * currencyMultiplier
        };
        console.log('QuoteService: Default pricing rule created:', pricingRule);
      }

      // Calculate base price
      let basePrice = Math.max(
        wordCount * pricingRule.pricePerWord,
        pricingRule.minimumCharge || (25 * this.getCurrencyMultiplier(currency))
      );
      console.log('QuoteService: Base price calculated:', basePrice);

      // Apply document type surcharge if using default pricing
      if (!await PricingRule.findOne({ sourceLanguage, targetLanguage, documentType, isActive: true })) {
        console.log('QuoteService: Applying document type surcharge for:', documentType);
        if (documentType === 'Legal') basePrice *= 1.5;
        else if (documentType === 'Medical') basePrice *= 1.3;
        else if (documentType === 'Technical') basePrice *= 1.2;
        console.log('QuoteService: Base price after surcharge:', basePrice);
      }

      // Calculate urgency fee
      const urgencyMultiplier = pricingRule.urgencyMultiplier[urgencyLevel] || 1.0;
      const urgencyFee = basePrice * (urgencyMultiplier - 1.0);
      console.log('QuoteService: Urgency multiplier:', urgencyMultiplier, 'Urgency fee:', urgencyFee);

      // Calculate notarization fee (adjusted for currency)
      const notarizationFeePerPage = 25 * this.getCurrencyMultiplier(currency);
      const notarizationFee = needsNotarization ? pageCount * notarizationFeePerPage : 0;
      console.log('QuoteService: Notarization fee per page:', notarizationFeePerPage, 'Total notarization fee:', notarizationFee);

      // Calculate total price
      const totalPrice = basePrice + urgencyFee + notarizationFee;
      console.log('QuoteService: Total price calculated:', totalPrice);

      // Calculate delivery dates
      const { estimatedDelivery, validUntil } = this.calculateDeliveryDates(urgencyLevel, wordCount);
      console.log('QuoteService: Delivery dates calculated:', { estimatedDelivery, validUntil });

      // Create quote object
      const quote = {
        _id: 'quote_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        clientName,
        clientEmail,
        clientPhone,
        sourceLanguage,
        targetLanguage,
        documentType,
        urgencyLevel,
        needsNotarization,
        specialInstructions,
        wordCount,
        pageCount,
        basePrice: Math.round(basePrice * 100) / 100,
        urgencyFee: Math.round(urgencyFee * 100) / 100,
        notarizationFee,
        totalPrice: Math.round(totalPrice * 100) / 100,
        currency,
        estimatedDelivery: estimatedDelivery.toISOString(),
        validUntil: validUntil.toISOString(),
        createdAt: new Date().toISOString()
      };

      console.log('Quote calculated:', quote._id, 'Total:', quote.totalPrice, quote.currency);
      console.log('QuoteService: Final quote object:', JSON.stringify(quote, null, 2));
      return quote;
    } catch (error) {
      console.error('QuoteService: Error calculating quote:', error);
      console.error('QuoteService: Error stack:', error.stack);
      throw new Error(`Failed to calculate quote: ${error.message}`);
    }
  }

  // Get currency multiplier for converting from USD base prices
  static getCurrencyMultiplier(currency) {
    const multipliers = {
      'USD': 1,
      'VND': 24000, // Approximate VND to USD rate
      'EUR': 0.85,
      'JPY': 110,
      'GBP': 0.75
    };
    return multipliers[currency] || 1;
  }

  // Get currency symbol for display
  static getCurrencySymbol(currency) {
    const symbols = {
      'USD': '$',
      'VND': '₫',
      'EUR': '€',
      'JPY': '¥',
      'GBP': '£'
    };
    return symbols[currency] || currency;
  }

  // Analyze uploaded files to count words and pages
  static async analyzeFiles(files) {
    try {
      console.log('QuoteService: Starting file analysis for', files.length, 'files');
      let totalWordCount = 0;
      let totalPageCount = 0;

      for (const file of files) {
        console.log(`Analyzing file: ${file.originalname}, size: ${file.size} bytes`);
        console.log('File buffer length:', file.buffer ? file.buffer.length : 'No buffer');

        const fileExtension = file.originalname.toLowerCase().split('.').pop();
        console.log('File extension:', fileExtension);
        let wordCount = 0;

        if (fileExtension === 'txt') {
          // For text files, count words directly
          const content = file.buffer.toString('utf-8');
          console.log('Text file content length:', content.length);
          wordCount = this.countWords(content);
        } else if (fileExtension === 'pdf') {
          // For PDF files, estimate based on file size (rough approximation)
          // Typically 1KB ≈ 100-150 words for text-heavy PDFs
          wordCount = Math.round(file.size / 1024 * 125);
        } else if (fileExtension === 'doc' || fileExtension === 'docx') {
          // For Word documents, estimate based on file size
          // Typically 1KB ≈ 80-120 words for Word documents
          wordCount = Math.round(file.size / 1024 * 100);
        } else {
          // Default estimation for other file types
          wordCount = Math.round(file.size / 1024 * 100);
        }

        // Ensure minimum word count
        wordCount = Math.max(wordCount, 50);

        totalWordCount += wordCount;
        console.log(`File ${file.originalname}: estimated ${wordCount} words`);
      }

      // Calculate page count (assuming 300 words per page)
      totalPageCount = Math.max(Math.ceil(totalWordCount / 300), 1);

      console.log(`Total analysis: ${totalWordCount} words, ${totalPageCount} pages`);

      return {
        wordCount: totalWordCount,
        pageCount: totalPageCount
      };
    } catch (error) {
      console.error('QuoteService: Error analyzing files:', error);
      console.error('QuoteService: Error stack:', error.stack);
      throw new Error(`Failed to analyze files: ${error.message}`);
    }
  }

  // Count words in text content
  static countWords(text) {
    if (!text || typeof text !== 'string') return 0;
    
    // Remove extra whitespace and split by whitespace
    const words = text.trim().split(/\s+/).filter(word => word.length > 0);
    return words.length;
  }

  // Calculate delivery dates based on urgency and word count
  static calculateDeliveryDates(urgencyLevel, wordCount) {
    let deliveryDays = 5; // Standard delivery

    // Adjust based on urgency
    if (urgencyLevel === 'urgent') {
      deliveryDays = 3;
    } else if (urgencyLevel === 'express') {
      deliveryDays = 1;
    }

    // Adjust based on word count (for very large documents)
    if (wordCount > 5000) {
      deliveryDays += Math.ceil((wordCount - 5000) / 2000);
    }

    // Ensure minimum delivery time based on urgency
    if (urgencyLevel === 'express' && deliveryDays > 2) {
      deliveryDays = 2;
    } else if (urgencyLevel === 'urgent' && deliveryDays > 5) {
      deliveryDays = 5;
    }

    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + deliveryDays);

    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 7); // Quote valid for 7 days

    return { estimatedDelivery, validUntil };
  }

  // Get supported languages
  static async getSupportedLanguages() {
    try {
      console.log('QuoteService: Fetching supported languages from pricing rules');
      
      // Get unique languages from pricing rules
      const sourceLanguages = await PricingRule.distinct('sourceLanguage', { isActive: true });
      const targetLanguages = await PricingRule.distinct('targetLanguage', { isActive: true });
      
      // Combine and deduplicate
      const allLanguages = [...new Set([...sourceLanguages, ...targetLanguages])];
      
      // If no languages in pricing rules, return default list
      if (allLanguages.length === 0) {
        console.log('No languages found in pricing rules, returning default list');
        return [
          'English', 'Vietnamese', 'Spanish', 'French', 'German',
          'Japanese', 'Korean', 'Chinese (Simplified)', 'Chinese (Traditional)',
          'Thai', 'Indonesian', 'Portuguese', 'Italian', 'Russian'
        ];
      }
      
      console.log(`Found ${allLanguages.length} supported languages`);
      return allLanguages.sort();
    } catch (error) {
      console.error('QuoteService: Error fetching supported languages:', error);
      throw new Error(`Failed to fetch supported languages: ${error.message}`);
    }
  }

  // Get document types
  static async getDocumentTypes() {
    try {
      console.log('QuoteService: Fetching document types from pricing rules');
      
      // Get unique document types from pricing rules
      const documentTypes = await PricingRule.distinct('documentType', { isActive: true });
      
      // If no document types in pricing rules, return default list
      if (documentTypes.length === 0) {
        console.log('No document types found in pricing rules, returning default list');
        return [
          'General', 'Legal', 'Medical', 'Technical', 'Business',
          'Academic', 'Marketing', 'Financial', 'Government', 'Personal'
        ];
      }
      
      console.log(`Found ${documentTypes.length} document types`);
      return documentTypes.sort();
    } catch (error) {
      console.error('QuoteService: Error fetching document types:', error);
      throw new Error(`Failed to fetch document types: ${error.message}`);
    }
  }
}

module.exports = QuoteService;