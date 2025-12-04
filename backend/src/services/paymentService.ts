import Razorpay from 'razorpay';
import crypto from 'crypto';

/**
 * Payment Service
 * Handle payment processing using Razorpay
 */

interface RazorpayConfig {
  keyId: string;
  keySecret: string;
}

interface PaymentOrderOptions {
  amount: number;
  currency?: string;
  receipt?: string;
  notes?: { [key: string]: string };
}

interface PaymentOrderResponse {
  success: boolean;
  orderId?: string;
  amount?: number;
  currency?: string;
  error?: string;
}

interface PaymentVerificationData {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

interface PaymentVerificationResponse {
  success: boolean;
  verified: boolean;
  message: string;
  error?: string;
}

interface RefundOptions {
  paymentId: string;
  amount?: number;
  notes?: { [key: string]: string };
}

interface RefundResponse {
  success: boolean;
  refundId?: string;
  amount?: number;
  error?: string;
}

// Razorpay configuration
const razorpayConfig: RazorpayConfig = {
  keyId: process.env.RAZORPAY_KEY_ID || '',
  keySecret: process.env.RAZORPAY_KEY_SECRET || '',
};

// Initialize Razorpay instance
let razorpayInstance: Razorpay | null = null;

try {
  if (razorpayConfig.keyId && razorpayConfig.keySecret) {
    razorpayInstance = new Razorpay({
      key_id: razorpayConfig.keyId,
      key_secret: razorpayConfig.keySecret,
    });
    console.log('✅ Razorpay initialized successfully');
  } else {
    console.warn('⚠️ Razorpay credentials not configured. Payment features will be disabled.');
  }
} catch (error: any) {
  console.error('❌ Error initializing Razorpay:', error.message);
}

/**
 * @desc    Create Razorpay order
 * @param   options - Order options (amount, currency, receipt, notes)
 * @returns Promise<PaymentOrderResponse>
 */
export const createPaymentOrder = async (
  options: PaymentOrderOptions
): Promise<PaymentOrderResponse> => {
  try {
    if (!razorpayInstance) {
      return {
        success: false,
        error: 'Payment service not configured',
      };
    }

    // Amount must be in paise (₹1 = 100 paise)
    const amountInPaise = Math.round(options.amount * 100);

    const orderOptions = {
      amount: amountInPaise,
      currency: options.currency || 'INR',
      receipt: options.receipt || `receipt_${Date.now()}`,
      notes: options.notes || {},
    };

    const order = await razorpayInstance.orders.create(orderOptions);

    console.log(`✅ Payment order created: ${order.id}`);

    return {
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    };
  } catch (error: any) {
    console.error('❌ Error creating payment order:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Verify Razorpay payment signature
 * @param   data - Payment verification data
 * @returns PaymentVerificationResponse
 */
export const verifyPaymentSignature = (
  data: PaymentVerificationData
): PaymentVerificationResponse => {
  try {
    if (!razorpayConfig.keySecret) {
      return {
        success: false,
        verified: false,
        message: 'Payment verification failed - Key secret not configured',
      };
    }

    // Generate signature
    const generatedSignature = crypto
      .createHmac('sha256', razorpayConfig.keySecret)
      .update(`${data.razorpayOrderId}|${data.razorpayPaymentId}`)
      .digest('hex');

    // Compare signatures
    const isValid = generatedSignature === data.razorpaySignature;

    if (isValid) {
      console.log(`✅ Payment verified: ${data.razorpayPaymentId}`);
      return {
        success: true,
        verified: true,
        message: 'Payment verified successfully',
      };
    } else {
      console.warn(`⚠️ Payment verification failed: ${data.razorpayPaymentId}`);
      return {
        success: true,
        verified: false,
        message: 'Payment verification failed - Invalid signature',
      };
    }
  } catch (error: any) {
    console.error('❌ Error verifying payment:', error.message);
    return {
      success: false,
      verified: false,
      message: 'Payment verification error',
      error: error.message,
    };
  }
};

/**
 * @desc    Fetch payment details by payment ID
 * @param   paymentId - Razorpay payment ID
 * @returns Promise<any>
 */
export const fetchPaymentDetails = async (paymentId: string): Promise<any> => {
  try {
    if (!razorpayInstance) {
      throw new Error('Payment service not configured');
    }

    const payment = await razorpayInstance.payments.fetch(paymentId);

    console.log(`✅ Payment details fetched: ${paymentId}`);
    return payment;
  } catch (error: any) {
    console.error('❌ Error fetching payment details:', error.message);
    return null;
  }
};

/**
 * @desc    Fetch order details by order ID
 * @param   orderId - Razorpay order ID
 * @returns Promise<any>
 */
export const fetchOrderDetails = async (orderId: string): Promise<any> => {
  try {
    if (!razorpayInstance) {
      throw new Error('Payment service not configured');
    }

    const order = await razorpayInstance.orders.fetch(orderId);

    console.log(`✅ Order details fetched: ${orderId}`);
    return order;
  } catch (error: any) {
    console.error('❌ Error fetching order details:', error.message);
    return null;
  }
};

/**
 * @desc    Create refund for a payment
 * @param   options - Refund options
 * @returns Promise<RefundResponse>
 */
export const createRefund = async (
  options: RefundOptions
): Promise<RefundResponse> => {
  try {
    if (!razorpayInstance) {
      return {
        success: false,
        error: 'Payment service not configured',
      };
    }

    const refundOptions: any = {
      notes: options.notes || {},
    };

    // If amount is specified, add it (in paise)
    if (options.amount) {
      refundOptions.amount = Math.round(options.amount * 100);
    }

    const refund = await razorpayInstance.payments.refund(
      options.paymentId,
      refundOptions
    );

    console.log(`✅ Refund created: ${refund.id}`);

    return {
      success: true,
      refundId: refund.id,
      amount: refund.amount,
    };
  } catch (error: any) {
    console.error('❌ Error creating refund:', error.message);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * @desc    Fetch refund details
 * @param   paymentId - Razorpay payment ID
 * @param   refundId - Razorpay refund ID
 * @returns Promise<any>
 */
export const fetchRefundDetails = async (
  paymentId: string,
  refundId: string
): Promise<any> => {
  try {
    if (!razorpayInstance) {
      throw new Error('Payment service not configured');
    }

    const refund = await razorpayInstance.payments.fetchRefund(
      paymentId,
      refundId
    );

    console.log(`✅ Refund details fetched: ${refundId}`);
    return refund;
  } catch (error: any) {
    console.error('❌ Error fetching refund details:', error.message);
    return null;
  }
};

/**
 * @desc    Create payment order for paid coupon
 * @param   userId - User ID
 * @param   festivalId - Festival ID
 * @param   amount - Payment amount in rupees
 * @returns Promise<PaymentOrderResponse>
 */
export const createCouponPaymentOrder = async (
  userId: string,
  festivalId: string,
  amount: number
): Promise<PaymentOrderResponse> => {
  const receipt = `coupon_${festivalId}_${userId}_${Date.now()}`;
  
  return createPaymentOrder({
    amount: amount,
    currency: 'INR',
    receipt: receipt,
    notes: {
      type: 'coupon_payment',
      userId: userId,
      festivalId: festivalId,
    },
  });
};

/**
 * @desc    Create payment order for donation
 * @param   userId - User ID
 * @param   amount - Donation amount in rupees
 * @param   purpose - Donation purpose
 * @returns Promise<PaymentOrderResponse>
 */
export const createDonationPaymentOrder = async (
  userId: string,
  amount: number,
  purpose: string = 'general'
): Promise<PaymentOrderResponse> => {
  const receipt = `donation_${userId}_${Date.now()}`;
  
  return createPaymentOrder({
    amount: amount,
    currency: 'INR',
    receipt: receipt,
    notes: {
      type: 'donation',
      userId: userId,
      purpose: purpose,
    },
  });
};

/**
 * @desc    Convert amount from rupees to paise
 * @param   rupees - Amount in rupees
 * @returns Amount in paise
 */
export const rupeesToPaise = (rupees: number): number => {
  return Math.round(rupees * 100);
};

/**
 * @desc    Convert amount from paise to rupees
 * @param   paise - Amount in paise
 * @returns Amount in rupees
 */
export const paiseToRupees = (paise: number): number => {
  return paise / 100;
};

/**
 * @desc    Format amount for display
 * @param   amount - Amount in rupees
 * @returns Formatted string (e.g., "₹50.00")
 */
export const formatAmount = (amount: number): string => {
  return `₹${amount.toFixed(2)}`;
};

/**
 * @desc    Get payment status text
 * @param   status - Razorpay payment status
 * @returns User-friendly status text
 */
export const getPaymentStatusText = (status: string): string => {
  const statusMap: { [key: string]: string } = {
    created: 'Payment Initiated',
    authorized: 'Payment Authorized',
    captured: 'Payment Success',
    refunded: 'Refunded',
    failed: 'Payment Failed',
  };

  return statusMap[status] || 'Unknown Status';
};

/**
 * @desc    Generate payment receipt data
 * @param   payment - Payment details
 * @returns Receipt data object
 */
export const generatePaymentReceipt = (payment: any) => {
  return {
    receiptId: payment.id,
    orderId: payment.order_id,
    amount: paiseToRupees(payment.amount),
    amountFormatted: formatAmount(paiseToRupees(payment.amount)),
    currency: payment.currency,
    status: payment.status,
    statusText: getPaymentStatusText(payment.status),
    method: payment.method || 'Not specified',
    email: payment.email || '',
    contact: payment.contact || '',
    createdAt: new Date(payment.created_at * 1000),
    description: payment.description || '',
    notes: payment.notes || {},
  };
};

/**
 * @desc    Check if payment service is configured
 * @returns boolean
 */
export const isPaymentServiceConfigured = (): boolean => {
  return !!razorpayInstance;
};

/**
 * @desc    Get Razorpay Key ID (for frontend)
 * @returns Razorpay Key ID
 */
export const getRazorpayKeyId = (): string => {
  return razorpayConfig.keyId;
};

export default {
  createPaymentOrder,
  verifyPaymentSignature,
  fetchPaymentDetails,
  fetchOrderDetails,
  createRefund,
  fetchRefundDetails,
  createCouponPaymentOrder,
  createDonationPaymentOrder,
  rupeesToPaise,
  paiseToRupees,
  formatAmount,
  getPaymentStatusText,
  generatePaymentReceipt,
  isPaymentServiceConfigured,
  getRazorpayKeyId,
};

/**
 * USAGE EXAMPLES:
 * 
 * 1. Create payment order (for paid coupon):
 *    import { createCouponPaymentOrder } from '../services/paymentService';
 *    
 *    const result = await createCouponPaymentOrder(
 *      user._id.toString(),
 *      festival._id.toString(),
 *      50 // ₹50
 *    );
 *    
 *    if (result.success) {
 *      res.json({
 *        success: true,
 *        orderId: result.orderId,
 *        amount: result.amount,
 *        keyId: getRazorpayKeyId(), // Send to frontend
 *      });
 *    }
 * 
 * 2. Verify payment after user pays:
 *    import { verifyPaymentSignature } from '../services/paymentService';
 *    
 *    const verification = verifyPaymentSignature({
 *      razorpayOrderId: req.body.razorpay_order_id,
 *      razorpayPaymentId: req.body.razorpay_payment_id,
 *      razorpaySignature: req.body.razorpay_signature,
 *    });
 *    
 *    if (verification.verified) {
 *      // Payment verified - generate coupon
 *      const coupon = await Coupon.create({ ... });
 *    } else {
 *      // Payment verification failed
 *      throw new AppError('Payment verification failed', 400);
 *    }
 * 
 * 3. Create donation payment order:
 *    import { createDonationPaymentOrder } from '../services/paymentService';
 *    
 *    const result = await createDonationPaymentOrder(
 *      user._id.toString(),
 *      500, // ₹500
 *      'Temple Construction'
 *    );
 * 
 * 4. Fetch payment details:
 *    import { fetchPaymentDetails } from '../services/paymentService';
 *    
 *    const payment = await fetchPaymentDetails('pay_ABC123xyz');
 *    console.log(payment.status); // "captured", "failed", etc.
 * 
 * 5. Create refund:
 *    import { createRefund } from '../services/paymentService';
 *    
 *    const result = await createRefund({
 *      paymentId: 'pay_ABC123xyz',
 *      amount: 50, // Full or partial refund
 *      notes: { reason: 'User requested cancellation' },
 *    });
 * 
 * 6. Complete payment flow in controller:
 *    // Step 1: Create order
 *    export const initiatePayment = async (req, res, next) => {
 *      const { festivalId } = req.body;
 *      
 *      const festival = await Festival.findById(festivalId);
 *      const amount = festival.couponConfig.paidCouponAmount;
 *      
 *      const order = await createCouponPaymentOrder(
 *        req.user.id,
 *        festivalId,
 *        amount
 *      );
 *      
 *      res.json({
 *        success: true,
 *        orderId: order.orderId,
 *        amount: order.amount,
 *        keyId: getRazorpayKeyId(),
 *      });
 *    };
 *    
 *    // Step 2: Verify payment
 *    export const verifyPayment = async (req, res, next) => {
 *      const verification = verifyPaymentSignature(req.body);
 *      
 *      if (!verification.verified) {
 *        throw new AppError('Payment verification failed', 400);
 *      }
 *      
 *      // Generate coupon
 *      const coupon = await Coupon.create({
 *        user: req.user.id,
 *        festival: festivalId,
 *        paymentId: req.body.razorpay_payment_id,
 *        orderId: req.body.razorpay_order_id,
 *      });
 *      
 *      res.json({ success: true, data: coupon });
 *    };
 * 
 * 
 * SETUP INSTRUCTIONS:
 * 
 * 1. Sign up for Razorpay:
 *    - Go to https://razorpay.com/
 *    - Sign up for free account
 *    - Complete KYC for live mode (not needed for testing)
 * 
 * 2. Get API keys:
 *    - Go to Dashboard → Settings → API Keys
 *    - Generate Test Keys (for development)
 *    - Generate Live Keys (for production)
 * 
 * 3. Add to .env:
 *    # Razorpay Configuration (Test Mode)
 *    RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxx
 *    RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxx
 * 
 * 4. Install dependencies:
 *    npm install razorpay
 *    npm install --save-dev @types/razorpay
 * 
 * 
 * FRONTEND INTEGRATION (React Native):
 * 
 * 1. Install Razorpay SDK:
 *    npm install react-native-razorpay
 * 
 * 2. Payment flow:
 *    import RazorpayCheckout from 'react-native-razorpay';
 *    
 *    // Step 1: Get order from backend
 *    const response = await fetch('/api/payment/create-order', {
 *      method: 'POST',
 *      headers: { Authorization: `Bearer ${token}` },
 *      body: JSON.stringify({ festivalId: '...' }),
 *    });
 *    const { orderId, amount, keyId } = await response.json();
 *    
 *    // Step 2: Open Razorpay checkout
 *    const options = {
 *      description: 'Prasadam Coupon Payment',
 *      image: 'https://iskonbhopal.com/logo.png',
 *      currency: 'INR',
 *      key: keyId,
 *      amount: amount,
 *      order_id: orderId,
 *      name: 'ISKCON Bhopal',
 *      prefill: {
 *        email: user.email,
 *        contact: user.mobileNumber,
 *        name: user.fullName,
 *      },
 *      theme: { color: '#ff6b35' },
 *    };
 *    
 *    RazorpayCheckout.open(options)
 *      .then(async (data) => {
 *        // Step 3: Verify payment on backend
 *        await fetch('/api/payment/verify', {
 *          method: 'POST',
 *          body: JSON.stringify({
 *            razorpay_order_id: data.razorpay_order_id,
 *            razorpay_payment_id: data.razorpay_payment_id,
 *            razorpay_signature: data.razorpay_signature,
 *          }),
 *        });
 *        
 *        // Payment successful!
 *        Alert.alert('Success', 'Payment completed successfully!');
 *      })
 *      .catch((error) => {
 *        Alert.alert('Error', 'Payment failed');
 *      });
 * 
 * 
 * PAYMENT FLOW:
 * 
 * 1. User initiates payment (e.g., generate paid coupon)
 *    ↓
 * 2. Backend creates Razorpay order
 *    ↓
 * 3. Backend sends order_id to frontend
 *    ↓
 * 4. Frontend opens Razorpay checkout with order_id
 *    ↓
 * 5. User completes payment (UPI, card, netbanking, etc.)
 *    ↓
 * 6. Razorpay returns payment details to frontend
 *    ↓
 * 7. Frontend sends payment details to backend
 *    ↓
 * 8. Backend verifies signature
 *    ↓
 * 9. If verified → Generate coupon, send SMS/email
 *    ↓
 * 10. Return success to frontend
 * 
 * 
 * PAYMENT VERIFICATION:
 * 
 * Critical security step - ALWAYS verify signature on backend!
 * 
 * Razorpay sends:
 * - razorpay_order_id
 * - razorpay_payment_id
 * - razorpay_signature
 * 
 * Backend generates signature:
 * HMAC-SHA256(order_id + "|" + payment_id, key_secret)
 * 
 * If generated signature === razorpay_signature → Payment verified ✅
 * 
 * 
 * CURRENCY & AMOUNT:
 * 
 * Razorpay works in PAISE (not rupees):
 * - ₹1 = 100 paise
 * - ₹50 = 5000 paise
 * - ₹500 = 50000 paise
 * 
 * Always convert:
 * - Before sending to Razorpay: rupees * 100
 * - After receiving from Razorpay: paise / 100
 * 
 * 
 * PAYMENT METHODS SUPPORTED:
 * 
 * - UPI (Google Pay, PhonePe, Paytm, etc.)
 * - Cards (Credit/Debit)
 * - Net Banking
 * - Wallets (Paytm, Freecharge, etc.)
 * - EMI (for higher amounts)
 * 
 * 
 * REFUNDS:
 * 
 * - Full refund: Don't specify amount
 * - Partial refund: Specify amount in rupees
 * - Refund time: 5-7 business days
 * - Process instantly on Razorpay side
 * 
 * 
 * TESTING:
 * 
 * Use Razorpay test cards:
 * - Success: 4111 1111 1111 1111
 * - Failure: 4000 0000 0000 0002
 * - CVV: Any 3 digits
 * - Expiry: Any future date
 * 
 * Test UPI: success@razorpay
 * 
 * 
 * WEBHOOK (Optional):
 * 
 * For better reliability, setup webhook:
 * 1. Dashboard → Settings → Webhooks
 * 2. Add webhook URL: https://yourdomain.com/api/payment/webhook
 * 3. Select events: payment.captured, payment.failed
 * 4. Verify webhook signature in your endpoint
 * 
 * 
 * PRICING:
 * 
 * Razorpay charges:
 * - 2% per transaction + GST
 * - No setup fee
 * - No annual maintenance
 * 
 * Example:
 * ₹50 payment → Fee: ₹1.18 → You receive: ₹48.82
 * 
 * 
 * ERROR HANDLING:
 * 
 * Common errors:
 * - Payment failed: User cancelled or insufficient funds
 * - Signature mismatch: Security issue - investigate
 * - Invalid order_id: Order not found or expired
 * 
 * Always handle gracefully and provide user-friendly messages.
 */