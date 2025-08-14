const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  clientName: { type: String, required: true, trim: true },
  clientEmail: { type: String, required: true, trim: true, lowercase: true },

  sourceLanguage: { type: String, required: true, trim: true },
  targetLanguage: { type: String, required: true, trim:true },
  documentType: { type: String, required: true, trim: true },

  // --- Mô hình tính giá ---
  unitType: { type: String, enum: ['Page', 'Set', 'Word'], required: true },
  quantity: { type: Number, required: true, min: 1 },

  // --- Yêu cầu công chứng & Dấu ---
  requiresNotarization: { type: Boolean, default: false },
  sealType: { type: String, enum: ['Company', 'VPCC', 'Justice', 'None'], default: 'None' },
  sealFee: { type: Number, default: 0, min: 0 },
  copyCount: { type: Number, default: 0, min: 0 }, // Đã có sẵn trường này

  // --- Chi phí Khách hàng (KH) ---
  baseRate: { type: Number, required: true, min: 0 },
  specializationRate: { type: Number, default: 1.0, min: 1.0 },
  urgencyRate: { type: Number, default: 0, min: 0 },
  vatRate: { type: Number, default: 0, min: 0 }, // Đã có sẵn trường này
  requiresInvoice: { type: Boolean, default: false },

  // --- Chiết khấu ---
  discountPercentCustomer: { type: Number, default: 0, min: 0, max: 100 },
  discountPercentContractor: { type: Number, default: 0, min: 0, max: 100 },
  contractorDiscountConfirmed: { type: Boolean, default: false },
  discountAppliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  discountAppliedAt: { type: Date },

  // --- Thông tin Cộng tác viên (CTV) ---
  assignedContractors: [{
    contractor: { type: mongoose.Schema.Types.ObjectId, ref: 'Contractor', required: true },
    agreedRate: { type: Number, required: true, min: 0 },
  }],

  // --- Workflow tracking fields ---
  paymentMethod: { type: String, trim: true },
  paymentDate: { type: Date },
  paymentAmount: { type: Number, min: 0 },
  startDate: { type: Date },
  completedDate: { type: Date },
  deliveredDate: { type: Date },
  archivedDate: { type: Date },

  // --- Các trường được tính toán tự động ---
  pricing: {
    customer: {
      translationFee: { type: Number, default: 0 },
      sealFeeTotal: { type: Number, default: 0 },
      extraSealFee: { type: Number, default: 0 }, // Phí cho các bản sao
      urgencyFee: { type: Number, default: 0 },
      subtotal: { type: Number, default: 0 },
      discountAmount: { type: Number, default: 0 },
      vatAmount: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    contractor: {
      subtotal: { type: Number, default: 0 },
      discountAmount: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    profit: {
        amount: { type: Number, default: 0 },
        margin: { type: Number, default: 0 },
    }
  },

  // --- Thông tin chung ---
  specialInstructions: { type: String, trim: true, maxlength: 2000 },
  status: {
    type: String,
    enum: ['new', 'quoted', 'awaiting_payment', 'paid', 'in_progress', 'completed', 'delivered', 'archived', 'lost', 'cancelled'],
    default: 'new'
  },
  failureReason: {
    type: String,
    enum: ['price_too_high', 'timeline_not_met', 'chose_competitor', 'project_cancelled', 'client_changed_mind', 'other'],
    required: function() {
      return this.status === 'lost' || this.status === 'cancelled';
    }
  },
  failureNote: {
    type: String,
    trim: true,
    maxlength: 1000,
    required: function() {
      return (this.status === 'lost' || this.status === 'cancelled') && this.failureReason === 'other';
    }
  },
  failureUpdatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  failureUpdatedAt: { type: Date },
  estimatedDelivery: { type: Date, required: true },
  actualDelivery: { type: Date },
  files: [{
    name: { type: String, required: true },
    url: { type: String, required: true },
    type: { type: String, enum: ['source', 'translated', 'final'], required: true }
  }],
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// --- Indexes ---
orderSchema.index({ clientName: 'text', clientEmail: 'text' });
orderSchema.index({ status: 1, isActive: 1 });
orderSchema.index({ 'assignedContractors.contractor': 1, isActive: 1 });

// --- Virtuals ---
orderSchema.virtual('orderNumber').get(function() {
  return this._id.toString().slice(-6).toUpperCase();
});

// --- Instance Methods for Workflow Validation ---
orderSchema.methods.canTransitionTo = function(newStatus) {
  const validTransitions = {
    'new': ['quoted', 'lost', 'cancelled'],
    'quoted': ['awaiting_payment', 'paid', 'lost', 'cancelled'],
    'awaiting_payment': ['paid', 'lost', 'cancelled'],
    'paid': ['in_progress', 'lost', 'cancelled'],
    'in_progress': ['completed', 'lost', 'cancelled'],
    'completed': ['delivered', 'lost', 'cancelled'],
    'delivered': ['archived'],
    'archived': [],
    'lost': ['new'], // Can reopen
    'cancelled': ['new'] // Can reopen
  };

  return validTransitions[this.status]?.includes(newStatus) || false;
};

orderSchema.methods.getAvailableActions = function(userRole) {
  const actions = [];
  const status = this.status;

  // Define role permissions
  const canManageOrders = ['admin', 'sales_manager'].includes(userRole);
  const canManagePayments = ['admin', 'sales_manager', 'accountant'].includes(userRole);

  if (!canManageOrders && !canManagePayments) {
    return actions;
  }

  switch (status) {
    case 'new':
      if (canManageOrders) {
        actions.push('send-quote', 'mark-failure', 'assign-contractor');
      }
      break;

    case 'quoted':
      if (canManagePayments) {
        actions.push('confirm-payment');
      }
      if (canManageOrders) {
        actions.push('mark-failure', 'assign-contractor');
      }
      break;

    case 'awaiting_payment':
      if (canManagePayments) {
        actions.push('confirm-payment');
      }
      if (canManageOrders) {
        actions.push('mark-failure');
      }
      break;

    case 'paid':
      if (canManageOrders) {
        actions.push('start-progress', 'mark-failure', 'assign-contractor');
      }
      break;

    case 'in_progress':
      if (canManageOrders) {
        actions.push('complete', 'mark-failure', 'assign-contractor');
      }
      break;

    case 'completed':
      if (canManageOrders) {
        actions.push('deliver', 'mark-failure');
      }
      break;

    case 'delivered':
      if (canManageOrders) {
        actions.push('archive');
      }
      break;

    case 'lost':
    case 'cancelled':
      if (canManageOrders) {
        actions.push('reopen');
      }
      break;
  }

  return actions;
};

// --- Pre-save Hook: Bộ não tính toán của đơn hàng ---
orderSchema.pre('save', function(next) {
  try {
    console.log('Order Model: Pre-save hook starting for order:', this._id || 'new order');
    console.log('Order Model: Order data - clientName:', this.clientName, 'status:', this.status);
    console.log('Order Model: Pricing calculation starting...');

    const cust = this.pricing.customer;

    // 1. Tính phí dịch thuật
    cust.translationFee = this.baseRate * this.quantity * this.specializationRate;
    console.log('Order Model: Translation fee calculated:', cust.translationFee, '(baseRate:', this.baseRate, '* quantity:', this.quantity, '* specializationRate:', this.specializationRate, ')');

    // 2. Tính phí công chứng & sao y
    if (this.requiresNotarization && this.sealType !== 'None') {
      if (this.sealType === 'Company') {
        cust.sealFeeTotal = this.sealFee;
        cust.extraSealFee = 0; // Dấu công ty thường không tính phí sao y
      } else { // VPCC hoặc Justice
        cust.sealFeeTotal = this.sealFee * this.quantity;
        // SỬA LỖI & CẢI TIẾN: Tính phí cho các bản sao
        cust.extraSealFee = this.sealFee * this.copyCount;
      }
      console.log('Order Model: Seal fees calculated - sealType:', this.sealType, 'sealFeeTotal:', cust.sealFeeTotal, 'extraSealFee:', cust.extraSealFee);
    } else {
      cust.sealFeeTotal = 0;
      cust.extraSealFee = 0;
      console.log('Order Model: No seal fees - requiresNotarization:', this.requiresNotarization, 'sealType:', this.sealType);
    }

    // 3. Tính các chi phí còn lại
    cust.urgencyFee = cust.translationFee * this.urgencyRate;
    cust.subtotal = cust.translationFee + cust.sealFeeTotal + cust.extraSealFee + cust.urgencyFee;
    cust.discountAmount = cust.subtotal * (this.discountPercentCustomer / 100);

    const subtotalAfterDiscount = cust.subtotal - cust.discountAmount;
    // SỬA LỖI & CẢI TIẾN: Sử dụng vatRate linh hoạt
    cust.vatAmount = this.requiresInvoice ? subtotalAfterDiscount * this.vatRate : 0;
    cust.total = subtotalAfterDiscount + cust.vatAmount;

    console.log('Order Model: Customer pricing calculated - urgencyFee:', cust.urgencyFee, 'subtotal:', cust.subtotal, 'discountAmount:', cust.discountAmount, 'vatAmount:', cust.vatAmount, 'total:', cust.total);

    // 4. Tính chi phí CTV và lợi nhuận
    const ctv = this.pricing.contractor;
    ctv.subtotal = this.assignedContractors.reduce((sum, assignment) => {
        return sum + (assignment.agreedRate * this.quantity);
    }, 0);
    ctv.discountAmount = ctv.subtotal * (this.discountPercentContractor / 100);
    ctv.total = ctv.subtotal - ctv.discountAmount;

    this.pricing.profit.amount = cust.total - ctv.total;
    this.pricing.profit.margin = cust.total > 0 ? (this.pricing.profit.amount / cust.total) * 100 : 0;

    console.log('Order Model: Contractor pricing calculated - assignedContractors count:', this.assignedContractors.length, 'subtotal:', ctv.subtotal, 'discountAmount:', ctv.discountAmount, 'total:', ctv.total);
    console.log('Order Model: Profit calculated - amount:', this.pricing.profit.amount, 'margin:', this.pricing.profit.margin);
    console.log('Order Model: Pre-save hook completed successfully');

    next();
  } catch (error) {
    console.error('Order Model: Pre-save hook error:', error);
    console.error('Order Model: Error type:', typeof error);
    console.error('Order Model: Error message:', error.message);
    console.error('Order Model: Error stack:', error.stack);
    next(error);
  }
});

module.exports = mongoose.model('Order', orderSchema);