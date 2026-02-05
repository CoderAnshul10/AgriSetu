const notFound = (req, res, next) => {
    res.status(404).render('pages/error', {
        title: 'Page Not Found',
        errorCode: 404,
        errorMessage: 'The page you are looking for does not exist.',
        errorDetails: `The requested URL ${req.originalUrl} was not found on this server.`
    });
};

const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);

    let statusCode = err.statusCode || res.statusCode || 500;
    if (statusCode === 200) statusCode = 500;

    // Handle specific error types
    let message = err.message || 'Something went wrong!';
    let details = '';

    if (err.name === 'ValidationError') {
        statusCode = 400;
        const messages = Object.values(err.errors).map(e => e.message);
        message = 'Validation Error';
        details = messages.join(', ');
    }

    if (err.code === 11000) {
        statusCode = 400;
        const field = Object.keys(err.keyValue)[0];
        message = 'Duplicate Entry';
        details = `A record with this ${field} already exists.`;
    }

    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid ID';
        details = 'The provided ID is not valid.';
    }

    if (req.headers.accept && req.headers.accept.includes('application/json')) {
        return res.status(statusCode).json({
            success: false,
            message,
            details,
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        });
    }

    res.status(statusCode).render('pages/error', {
        title: 'Error',
        errorCode: statusCode,
        errorMessage: message,
        errorDetails: details || (process.env.NODE_ENV === 'development' ? err.stack : '')
    });
};

const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
    notFound,
    errorHandler,
    asyncHandler
};
