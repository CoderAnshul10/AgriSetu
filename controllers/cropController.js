const Crop = require('../models/Crop');
const Order = require('../models/Order');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getAllCrops = asyncHandler(async (req, res) => {
    const { category, search, sort, minPrice, maxPrice } = req.query;
    
    let query = { isAvailable: true };
    
    if (category && category !== 'all') {
        query.category = category;
    }
    
    if (search) {
        query.$or = [
            { displayName: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } }
        ];
    }
    
    if (minPrice || maxPrice) {
        query.pricePerUnit = {};
        if (minPrice) query.pricePerUnit.$gte = Number(minPrice);
        if (maxPrice) query.pricePerUnit.$lte = Number(maxPrice);
    }
    
    let sortOption = { createdAt: -1 };
    if (sort === 'price-low') sortOption = { pricePerUnit: 1 };
    if (sort === 'price-high') sortOption = { pricePerUnit: -1 };
    if (sort === 'quantity') sortOption = { quantity: -1 };
    
    const page = parseInt(req.query.page) || 1;
    const limit = 12;
    const skip = (page - 1) * limit;
    
    const [crops, total] = await Promise.all([
        Crop.find(query)
            .populate('farmer', 'name address')
            .sort(sortOption)
            .skip(skip)
            .limit(limit),
        Crop.countDocuments(query)
    ]);
    
    const totalPages = Math.ceil(total / limit);
    
    res.render('pages/crops/browse', {
        title: 'Browse Crops - AgriSetu',
        crops,
        filters: { category, search, sort, minPrice, maxPrice },
        pagination: {
            page,
            totalPages,
            total,
            hasNext: page < totalPages,
            hasPrev: page > 1
        },
        categories: ['cereals', 'pulses', 'oilseeds', 'commercial', 'vegetables', 'fruits', 'other']
    });
});

exports.getCropDetails = asyncHandler(async (req, res) => {
    const crop = await Crop.findById(req.params.id)
        .populate('farmer', 'name phone address createdAt');
    
    if (!crop) {
        req.session.error = 'Crop listing not found';
        return res.redirect('/crops');
    }
    
    crop.views += 1;
    await crop.save();
    
    const relatedCrops = await Crop.find({
        _id: { $ne: crop._id },
        category: crop.category,
        isAvailable: true
    })
    .limit(4)
    .populate('farmer', 'name');
    
    res.render('pages/crops/details', {
        title: `${crop.displayName} - AgriSetu`,
        crop,
        relatedCrops
    });
});

exports.getNewCropForm = (req, res) => {
    const mspReference = Crop.getMSPReference();
    
    res.render('pages/crops/new', {
        title: 'Add New Crop Listing - AgriSetu',
        mspReference,
        categories: ['cereals', 'pulses', 'oilseeds', 'commercial', 'vegetables', 'fruits', 'other']
    });
};

// Create new crop listing (farmer only)
exports.createCrop = asyncHandler(async (req, res) => {
    const {
        displayName,
        description,
        quantity,
        unit,
        pricePerUnit,
        category,
        harvestDate,
        isOrganic,
        state,
        district
    } = req.body;
    
    const crop = new Crop({
        farmer: req.session.user.id,
        name: displayName.toLowerCase().trim(),
        displayName,
        description,
        quantity: Number(quantity),
        unit: unit || 'kg',
        pricePerUnit: Number(pricePerUnit),
        category: category || 'other',
        harvestDate: harvestDate || null,
        isOrganic: isOrganic === 'on',
        location: {
            state: state || req.session.user.address?.state,
            district: district || req.session.user.address?.district
        }
    });
    
    await crop.save();
    
    req.session.success = 'Crop listing created successfully!';
    res.redirect('/crops/my-listings');
});

exports.getMyListings = asyncHandler(async (req, res) => {
    const crops = await Crop.find({ farmer: req.session.user.id })
        .sort({ createdAt: -1 });
    
    const cropsWithOrderCounts = await Promise.all(
        crops.map(async (crop) => {
            const orderCount = await Order.countDocuments({ crop: crop._id });
            return { ...crop.toObject(), orderCount };
        })
    );
    
    res.render('pages/crops/my-listings', {
        title: 'My Crop Listings - AgriSetu',
        crops: cropsWithOrderCounts
    });
});

exports.getEditCropForm = asyncHandler(async (req, res) => {
    const crop = await Crop.findOne({
        _id: req.params.id,
        farmer: req.session.user.id
    });
    
    if (!crop) {
        req.session.error = 'Crop listing not found or access denied';
        return res.redirect('/crops/my-listings');
    }
    
    const mspReference = Crop.getMSPReference();
    
    res.render('pages/crops/edit', {
        title: 'Edit Crop Listing - AgriSetu',
        crop,
        mspReference,
        categories: ['cereals', 'pulses', 'oilseeds', 'commercial', 'vegetables', 'fruits', 'other']
    });
});

exports.updateCrop = asyncHandler(async (req, res) => {
    const crop = await Crop.findOne({
        _id: req.params.id,
        farmer: req.session.user.id
    });
    
    if (!crop) {
        req.session.error = 'Crop listing not found or access denied';
        return res.redirect('/crops/my-listings');
    }
    
    const {
        displayName,
        description,
        quantity,
        unit,
        pricePerUnit,
        category,
        harvestDate,
        isOrganic,
        isAvailable,
        state,
        district
    } = req.body;
    
    // Update fields
    crop.displayName = displayName;
    crop.name = displayName.toLowerCase().trim();
    crop.description = description;
    crop.quantity = Number(quantity);
    crop.unit = unit || 'kg';
    crop.pricePerUnit = Number(pricePerUnit);
    crop.category = category || 'other';
    crop.harvestDate = harvestDate || null;
    crop.isOrganic = isOrganic === 'on';
    crop.isAvailable = isAvailable !== 'off';
    crop.location = { state, district };
    
    await crop.save();
    
    req.session.success = 'Crop listing updated successfully!';
    res.redirect('/crops/my-listings');
});

exports.deleteCrop = asyncHandler(async (req, res) => {
    const crop = await Crop.findOneAndDelete({
        _id: req.params.id,
        farmer: req.session.user.id
    });
    
    if (!crop) {
        req.session.error = 'Crop listing not found or access denied';
        return res.redirect('/crops/my-listings');
    }
    
    req.session.success = 'Crop listing deleted successfully';
    res.redirect('/crops/my-listings');
});

exports.toggleAvailability = asyncHandler(async (req, res) => {
    const crop = await Crop.findOne({
        _id: req.params.id,
        farmer: req.session.user.id
    });
    
    if (!crop) {
        return res.status(404).json({ success: false, message: 'Crop not found' });
    }
    
    crop.isAvailable = !crop.isAvailable;
    await crop.save();
    
    res.json({
        success: true,
        isAvailable: crop.isAvailable,
        message: crop.isAvailable ? 'Listing is now active' : 'Listing is now hidden'
    });
});
