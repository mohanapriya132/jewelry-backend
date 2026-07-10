const express = require('express');
const crypto = require('crypto');
const razorpayInstance = require('../config/razorpay');
const supabase = require('../config/supabase');

const router = express.Router();

// POST /api/payment/create-order
router.post('/create-order', async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt } = req.body;

    if (!amount) {
      return res.status(400).json({ success: false, message: 'Amount is required' });
    }

    const amountInPaise = Math.round(Number(amount) * 100);

    console.log(`[Razorpay] Original amount received: ${amount}`);
    console.log(`[Razorpay] Final integer amount in paise sent: ${amountInPaise}`);

    const options = {
      amount: amountInPaise, // Razorpay amount must be an integer in paise
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
    };

    const order = await razorpayInstance.orders.create(options);

    if (!order) {
      return res.status(500).json({ success: false, message: 'Failed to create order' });
    }

    res.status(200).json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('Error in create-order:', error);
    res.status(500).json({ success: false, message: 'Server error during order creation', error: error.message });
  }
});

// POST /api/payment/verify
router.post('/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing required parameters' });
    }

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      // Payment is verified
      try {
        const order = await razorpayInstance.orders.fetch(razorpay_order_id);
        
        const { error: dbError } = await supabase
          .from('payments')
          .insert([
            {
              order_id: razorpay_order_id,
              payment_id: razorpay_payment_id,
              amount: order.amount,
              status: 'successful',
              created_at: new Date().toISOString()
            }
          ]);
          
        if (dbError) {
          console.error('Error saving payment to Supabase:', dbError);
        }
      } catch (err) {
        console.error('Error fetching order from Razorpay or inserting to DB:', err);
      }

      res.status(200).json({
        success: true,
        message: 'Payment verified successfully',
        payment_id: razorpay_payment_id,
        order_id: razorpay_order_id
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Payment verification failed: Invalid signature'
      });
    }
  } catch (error) {
    console.error('Error in verify payment:', error);
    res.status(500).json({ success: false, message: 'Server error during payment verification' });
  }
});

module.exports = router;
