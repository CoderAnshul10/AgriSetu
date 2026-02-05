const validateRegistration = (req, res, next) => {
    const { name, email, password, confirmPassword, role, phone } = req.body;
    const errors = [];

    if (!name || name.trim().length < 2) {
        errors.push('Name must be at least 2 characters long');
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!email || !emailRegex.test(email)) {
        errors.push('Please enter a valid email address');
    }

    if (!password || password.length < 6) {
        errors.push('Password must be at least 6 characters long');
    }

    if (password !== confirmPassword) {
        errors.push('Passwords do not match');
    }

    if (!role || !['farmer', 'buyer'].includes(role)) {
        errors.push('Please select a valid role (farmer or buyer)');
    }

    if (phone && !/^[0-9]{10}$/.test(phone)) {
        errors.push('Phone number must be 10 digits');
    }

    if (errors.length > 0) {
        req.session.error = errors.join('. ');
        return res.redirect('/auth/register');
    }

    next();
};

const validateLogin = (req, res, next) => {
    const { email, password } = req.body;
    const errors = [];

    if (!email || !email.trim()) {
        errors.push('Email is required');
    }

    if (!password) {
        errors.push('Password is required');
    }

    if (errors.length > 0) {
        req.session.error = errors.join('. ');
        return res.redirect('/auth/login');
    }

    next();
};

const validateCropListing = (req, res, next) => {
    const { displayName, quantity, pricePerUnit, category } = req.body;
    const errors = [];

    if (!displayName || displayName.trim().length < 2) {
        errors.push('Crop name must be at least 2 characters');
    }

    if (!quantity || isNaN(quantity) || Number(quantity) < 1) {
        errors.push('Quantity must be at least 1');
    }

    if (!pricePerUnit || isNaN(pricePerUnit) || Number(pricePerUnit) < 1) {
        errors.push('Price must be a positive number');
    }

    const validCategories = ['cereals', 'pulses', 'oilseeds', 'commercial', 'vegetables', 'fruits', 'other'];
    if (category && !validCategories.includes(category)) {
        errors.push('Please select a valid category');
    }

    if (errors.length > 0) {
        req.session.error = errors.join('. ');
        return res.redirect('/crops/new');
    }

    next();
};

const validateOrder = (req, res, next) => {
    const { quantity, street, city, state, pincode, phone } = req.body;
    const errors = [];

    if (!quantity || isNaN(quantity) || Number(quantity) < 1) {
        errors.push('Quantity must be at least 1');
    }

    if (!street || street.trim().length < 5) {
        errors.push('Street address is required');
    }

    if (!city || city.trim().length < 2) {
        errors.push('City is required');
    }

    if (!state || state.trim().length < 2) {
        errors.push('State is required');
    }

    if (!pincode || !/^[0-9]{6}$/.test(pincode)) {
        errors.push('Valid 6-digit pincode is required');
    }

    if (!phone || !/^[0-9]{10}$/.test(phone)) {
        errors.push('Valid 10-digit phone number is required');
    }

    if (errors.length > 0) {
        req.session.error = errors.join('. ');
        return res.redirect('back');
    }

    next();
};

const sanitizeInput = (req, res, next) => {
    const sanitize = (obj) => {
        for (let key in obj) {
            if (typeof obj[key] === 'string') {
                obj[key] = obj[key]
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .trim();
            } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                sanitize(obj[key]);
            }
        }
    };

    if (req.body) sanitize(req.body);
    if (req.query) sanitize(req.query);
    
    next();
};

module.exports = {
    validateRegistration,
    validateLogin,
    validateCropListing,
    validateOrder,
    sanitizeInput
};
