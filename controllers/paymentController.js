const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');
const { asyncHandler } = require('../middleware/errorHandler');

const isRazorpayConfigured = () => {
    return process.env.RAZORPAY_KEY_ID && 
           process.env.RAZORPAY_KEY_SECRET &&
           !process.env.RAZORPAY_KEY_ID.includes('your_key') &&
           !process.env.RAZORPAY_KEY_ID.includes('XXXX');
};

let razorpay = null;
if (isRazorpayConfigured()) {
    razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
    });
}

exports.getCheckout = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.orderId)
        .populate('crop', 'displayName pricePerUnit unit')
        .populate('farmer', 'name');
    
    if (!order) {
        req.session.error = 'Order not found';
        return res.redirect('/orders');
    }
    
    // Verify buyer owns this order
    if (order.buyer.toString() !== req.session.user.id) {
        req.session.error = 'Access denied';
        return res.redirect('/orders');
    }
    
    if (order.status !== 'pending') {
        req.session.error = 'This order has already been processed';
        return res.redirect(`/orders/${order._id}`);
    }
    
    // Require Razorpay test keys to be configured
    if (!isRazorpayConfigured() || !razorpay) {
        req.session.error = 'Payment is not configured. Please set Razorpay test keys in .env';
        return res.redirect('/orders');
    }

    let razorpayOrderId = null;
    if (razorpay) {
        const razorpayOrder = await razorpay.orders.create({
            amount: Math.round(order.totalAmount * 100),
            currency: 'INR',
            receipt: order.orderNumber,
            notes: {
                orderId: order._id.toString(),
                buyerId: order.buyer.toString(),
                farmerId: order.farmer._id.toString()
            }
        });
        
        order.payment.razorpayOrderId = razorpayOrder.id;
        await order.save();
        razorpayOrderId = razorpayOrder.id;
    }
    
    res.render('pages/payment/checkout', {
        title: 'Checkout - AgriSetu',
        order,
        razorpayOrderId,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID,
        user: req.session.user
    });
});


exports.verifyPayment = asyncHandler(async (req, res) => {
    const { 
        razorpay_order_id, 
        razorpay_payment_id, 
        razorpay_signature,
        order_id 
    } = req.body;
    
    const order = await Order.findById(order_id);
    
    if (!order) {
        return res.status(404).json({
            success: false,
            message: 'Order not found'
        });
    }
    
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest('hex');
    
    const isAuthentic = expectedSignature === razorpay_signature;
    
    if (!isAuthentic) {
        return res.status(400).json({
            success: false,
            message: 'Payment verification failed'
        });
    }
    
    const payment = await razorpay.payments.fetch(razorpay_payment_id);
    
    await order.markAsPaid({
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        method: payment.method
    });
    
    res.json({
        success: true,
        message: 'Payment verified successfully',
        orderId: order._id
    });
});

exports.paymentSuccess = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.orderId)
        .populate('crop', 'displayName')
        .populate('farmer', 'name');
    
    if (!order) {
        req.session.error = 'Order not found';
        return res.redirect('/orders');
    }
    
    res.render('pages/payment/success', {
        title: 'Payment Successful - AgriSetu',
        order
    });
});

exports.paymentFailure = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.orderId);
    
    res.render('pages/payment/failure', {
        title: 'Payment Failed - AgriSetu',
        order
    });
});
