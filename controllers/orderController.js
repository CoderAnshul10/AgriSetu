const Order = require('../models/Order');
const Crop = require('../models/Crop');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getOrderForm = asyncHandler(async (req, res) => {
    const crop = await Crop.findById(req.params.cropId)
        .populate('farmer', 'name phone address');
    
    if (!crop) {
        req.session.error = 'Crop listing not found';
        return res.redirect('/crops');
    }
    
    if (!crop.isAvailable) {
        req.session.error = 'This crop is no longer available';
        return res.redirect('/crops');
    }
    
    if (crop.farmer._id.toString() === req.session.user.id) {
        req.session.error = 'You cannot order your own crop listing';
        return res.redirect(`/crops/${crop._id}`);
    }
    
    res.render('pages/orders/new', {
        title: 'Place Order - AgriSetu',
        crop
    });
});

exports.createOrder = asyncHandler(async (req, res) => {
    const { quantity, street, city, state, pincode, phone, notes } = req.body;
    
    const crop = await Crop.findById(req.params.cropId)
        .populate('farmer', 'name');
    
    if (!crop) {
        req.session.error = 'Crop listing not found';
        return res.redirect('/crops');
    }
    
    if (!crop.isAvailable) {
        req.session.error = 'This crop is no longer available';
        return res.redirect('/crops');
    }
    
    if (Number(quantity) > crop.quantity) {
        req.session.error = `Only ${crop.quantity} ${crop.unit} available`;
        return res.redirect(`/orders/new/${crop._id}`);
    }
    
    const order = new Order({
        buyer: req.session.user.id,
        farmer: crop.farmer._id,
        crop: crop._id,
        quantity: Number(quantity),
        unit: crop.unit,
        pricePerUnit: crop.pricePerUnit,
        totalAmount: Number(quantity) * crop.pricePerUnit,
        deliveryAddress: {
            street,
            city,
            state,
            pincode,
            phone
        },
        buyerNotes: notes
    });
    
    await order.save();
    
    res.redirect(`/payment/checkout/${order._id}`);
});

exports.getBuyerOrders = asyncHandler(async (req, res) => {
    const { status } = req.query;
    
    let query = { buyer: req.session.user.id };
    if (status && status !== 'all') {
        query.status = status;
    }
    
    const orders = await Order.find(query)
        .populate('crop', 'displayName pricePerUnit unit')
        .populate('farmer', 'name phone')
        .sort({ createdAt: -1 });
    
    // Group orders by status for dashboard stats
    const stats = {
        pending: await Order.countDocuments({ buyer: req.session.user.id, status: 'pending' }),
        paid: await Order.countDocuments({ buyer: req.session.user.id, status: 'paid' }),
        completed: await Order.countDocuments({ buyer: req.session.user.id, status: 'completed' }),
        total: await Order.countDocuments({ buyer: req.session.user.id })
    };
    
    res.render('pages/orders/buyer-orders', {
        title: 'My Orders - AgriSetu',
        orders,
        stats,
        currentFilter: status || 'all'
    });
});

exports.getFarmerOrders = asyncHandler(async (req, res) => {
    const { status } = req.query;
    
    let query = { farmer: req.session.user.id };
    if (status && status !== 'all') {
        query.status = status;
    }
    
    const orders = await Order.find(query)
        .populate('crop', 'displayName pricePerUnit unit')
        .populate('buyer', 'name phone address')
        .sort({ createdAt: -1 });
    
    // Group orders by status for dashboard stats
    const stats = {
        pending: await Order.countDocuments({ farmer: req.session.user.id, status: 'pending' }),
        paid: await Order.countDocuments({ farmer: req.session.user.id, status: 'paid' }),
        completed: await Order.countDocuments({ farmer: req.session.user.id, status: 'completed' }),
        total: await Order.countDocuments({ farmer: req.session.user.id })
    };
    
    const completedOrders = await Order.find({ 
        farmer: req.session.user.id, 
        status: { $in: ['paid', 'completed'] }
    });
    const totalEarnings = completedOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    
    res.render('pages/orders/farmer-orders', {
        title: 'Received Orders - AgriSetu',
        orders,
        stats,
        totalEarnings,
        currentFilter: status || 'all'
    });
});

exports.getOrderDetails = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id)
        .populate('crop')
        .populate('buyer', 'name email phone address')
        .populate('farmer', 'name email phone address');
    
    if (!order) {
        req.session.error = 'Order not found';
        return res.redirect('/orders');
    }
    
    const userId = req.session.user.id;
    if (order.buyer._id.toString() !== userId && order.farmer._id.toString() !== userId) {
        req.session.error = 'Access denied';
        return res.redirect('/orders');
    }
    
    res.render('pages/orders/details', {
        title: `Order ${order.orderNumber} - AgriSetu`,
        order,
        isBuyer: order.buyer._id.toString() === userId,
        isFarmer: order.farmer._id.toString() === userId
    });
});

exports.markAsCompleted = asyncHandler(async (req, res) => {
    const order = await Order.findOne({
        _id: req.params.id,
        farmer: req.session.user.id
    });
    
    if (!order) {
        req.session.error = 'Order not found';
        return res.redirect('/orders/received');
    }
    
    if (order.status !== 'paid') {
        req.session.error = 'Only paid orders can be marked as completed';
        return res.redirect(`/orders/${order._id}`);
    }
    
    await order.markAsCompleted();
    
    const crop = await Crop.findById(order.crop);
    if (crop) {
        crop.quantity -= order.quantity;
        if (crop.quantity <= 0) {
            crop.quantity = 0;
            crop.isAvailable = false;
        }
        await crop.save();
    }
    
    req.session.success = 'Order marked as completed!';
    res.redirect(`/orders/${order._id}`);
});

exports.cancelOrder = asyncHandler(async (req, res) => {
    const order = await Order.findOne({
        _id: req.params.id,
        buyer: req.session.user.id
    });
    
    if (!order) {
        req.session.error = 'Order not found';
        return res.redirect('/orders');
    }
    
    if (order.status !== 'pending') {
        req.session.error = 'Cannot cancel this order';
        return res.redirect(`/orders/${order._id}`);
    }
    
    await order.cancelOrder();
    
    req.session.success = 'Order cancelled successfully';
    res.redirect('/orders');
});
