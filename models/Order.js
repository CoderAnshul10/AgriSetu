const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    orderNumber: {
        type: String,
        unique: true
    },
    buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    farmer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    crop: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Crop',
        required: true
    },
    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: [1, 'Quantity must be at least 1']
    },
    unit: {
        type: String,
        enum: ['kg', 'quintal', 'ton'],
        default: 'kg'
    },
    pricePerUnit: {
        type: Number,
        required: true
    },
    totalAmount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'paid', 'completed', 'cancelled'],
        default: 'pending'
    },
    payment: {
        razorpayOrderId: { type: String },
        razorpayPaymentId: { type: String },
        razorpaySignature: { type: String },
        paidAt: { type: Date },
        method: { type: String }
    },
    deliveryAddress: {
        street: { type: String },
        city: { type: String },
        state: { type: String },
        pincode: { type: String },
        phone: { type: String }
    },
    buyerNotes: {
        type: String,
        maxlength: 300
    },
    farmerNotes: {
        type: String,
        maxlength: 300
    },
    paidAt: { type: Date },
    completedAt: { type: Date },
    cancelledAt: { type: Date }
}, {
    timestamps: true
});

orderSchema.pre('save', async function(next) {
    if (!this.orderNumber) {
        const date = new Date();
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
        const random = Math.floor(10000 + Math.random() * 90000);
        this.orderNumber = `AG-${dateStr}-${random}`;
    }
    next();
});

orderSchema.pre('save', function(next) {
    this.totalAmount = this.quantity * this.pricePerUnit;
    next();
});

orderSchema.index({ buyer: 1, status: 1 });
orderSchema.index({ farmer: 1, status: 1 });

orderSchema.methods.markAsPaid = function(paymentDetails) {
    this.status = 'paid';
    this.paidAt = new Date();
    this.payment = {
        ...this.payment,
        ...paymentDetails,
        paidAt: new Date()
    };
    return this.save();
};

orderSchema.methods.markAsCompleted = function() {
    this.status = 'completed';
    this.completedAt = new Date();
    return this.save();
};

orderSchema.methods.cancelOrder = function() {
    if (this.status === 'paid' || this.status === 'completed') {
        throw new Error('Cannot cancel a paid or completed order');
    }
    this.status = 'cancelled';
    this.cancelledAt = new Date();
    return this.save();
};

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
