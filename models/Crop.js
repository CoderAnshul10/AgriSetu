const mongoose = require('mongoose');

// MSP reference prices (2024-25)
const MSP_REFERENCE = {
    'paddy': 2300,
    'wheat': 2275,
    'maize': 2225,
    'jowar': 3371,
    'bajra': 2625,
    'ragi': 4290,
    'arhar': 7550,
    'moong': 8682,
    'urad': 7400,
    'groundnut': 6783,
    'soybean': 4892,
    'sunflower': 7280,
    'sugarcane': 340,
    'cotton': 7121,
    'jute': 5335,
    'mustard': 5650,
    'barley': 1850,
    'gram': 5440,
    'lentil': 6425,
    'safflower': 5800,
    'potato': 1500,
    'onion': 2000,
    'tomato': 2500,
    'other': 0
};

const cropSchema = new mongoose.Schema({
    farmer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Crop name is required'],
        trim: true,
        lowercase: true
    },
    displayName: {
        type: String,
        required: [true, 'Display name is required'],
        trim: true
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Description cannot exceed 500 characters']
    },
    quantity: {
        type: Number,
        required: [true, 'Quantity is required'],
        min: [1, 'Quantity must be at least 1 kg']
    },
    unit: {
        type: String,
        enum: ['kg', 'quintal', 'ton'],
        default: 'kg'
    },
    pricePerUnit: {
        type: Number,
        required: [true, 'Price per unit is required'],
        min: [1, 'Price must be positive']
    },
    referenceMSP: {
        type: Number,
        default: 0
    },
    category: {
        type: String,
        enum: ['cereals', 'pulses', 'oilseeds', 'commercial', 'vegetables', 'fruits', 'other'],
        default: 'other'
    },
    harvestDate: {
        type: Date
    },
    availableFrom: {
        type: Date,
        default: Date.now
    },
    images: [{
        type: String // URLs to crop images
    }],
    isOrganic: {
        type: Boolean,
        default: false
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    location: {
        state: { type: String, trim: true },
        district: { type: String, trim: true }
    },
    views: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

cropSchema.pre('save', function(next) {
    const cropKey = this.name.toLowerCase();
    this.referenceMSP = MSP_REFERENCE[cropKey] || 0;
    next();
});

cropSchema.virtual('totalValue').get(function() {
    return this.quantity * this.pricePerUnit;
});

cropSchema.virtual('priceVsMSP').get(function() {
    if (this.referenceMSP === 0) return null;
    const diff = ((this.pricePerUnit - this.referenceMSP) / this.referenceMSP) * 100;
    return diff.toFixed(1);
});

cropSchema.index({ name: 'text', displayName: 'text', description: 'text' });
cropSchema.index({ isAvailable: 1, category: 1 });

cropSchema.statics.getMSPReference = function() {
    return MSP_REFERENCE;
};

const Crop = mongoose.model('Crop', cropSchema);

module.exports = Crop;
