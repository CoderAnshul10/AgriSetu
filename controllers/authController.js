const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');

exports.getLogin = (req, res) => {
    res.render('pages/auth/login', {
        title: 'Login - AgriSetu'
    });
};

exports.postLogin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
        req.session.error = 'Invalid email or password';
        return res.redirect('/auth/login');
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
        req.session.error = 'Invalid email or password';
        return res.redirect('/auth/login');
    }

    req.session.user = user.getPublicProfile();
    req.session.success = `Welcome back, ${user.name}!`;

    if (user.role === 'farmer') {
        res.redirect('/crops/my-listings');
    } else {
        res.redirect('/crops');
    }
});

exports.getRegister = (req, res) => {
    res.render('pages/auth/register', {
        title: 'Register - AgriSetu'
    });
};

exports.postRegister = asyncHandler(async (req, res) => {
    const { name, email, password, role, phone, state, district, village } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
        req.session.error = 'An account with this email already exists';
        return res.redirect('/auth/register');
    }

    const user = new User({
        name,
        email: email.toLowerCase(),
        password,
        role,
        phone,
        address: {
            state,
            district,
            village
        }
    });

    await user.save();

    req.session.user = user.getPublicProfile();
    req.session.success = 'Registration successful! Welcome to AgriSetu.';

    if (role === 'farmer') {
        res.redirect('/crops/new');
    } else {
        res.redirect('/crops');
    }
});

exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Error destroying session:', err);
        }
        res.redirect('/');
    });
};

exports.getProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.session.user.id);

    if (!user) {
        req.session.error = 'User not found';
        return res.redirect('/');
    }

    res.render('pages/auth/profile', {
        title: 'My Profile - AgriSetu',
        profile: user.getPublicProfile()
    });
});

exports.updateProfile = asyncHandler(async (req, res) => {
    const { name, phone, state, district, village } = req.body;

    const user = await User.findById(req.session.user.id);

    if (!user) {
        req.session.error = 'User not found';
        return res.redirect('/');
    }

    user.name = name || user.name;
    user.phone = phone || user.phone;
    user.address = {
        state: state || user.address?.state,
        district: district || user.address?.district,
        village: village || user.address?.village
    };

    await user.save();

    req.session.user = user.getPublicProfile();
    req.session.success = 'Profile updated successfully';

    res.redirect('/auth/profile');
});
