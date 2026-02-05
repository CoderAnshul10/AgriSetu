const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.user) {
        return next();
    }
    
    req.session.error = 'Please log in to access this page';
    res.redirect('/auth/login');
};

const isNotAuthenticated = (req, res, next) => {
    if (req.session && req.session.user) {
        return res.redirect('/');
    }
    next();
};

const isFarmer = (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'farmer') {
        return next();
    }
    
    req.session.error = 'Access denied. Farmers only.';
    res.redirect('/');
};

const isBuyer = (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'buyer') {
        return next();
    }
    
    req.session.error = 'Access denied. Buyers only.';
    res.redirect('/');
};

module.exports = {
    isAuthenticated,
    isNotAuthenticated,
    isFarmer,
    isBuyer
};
