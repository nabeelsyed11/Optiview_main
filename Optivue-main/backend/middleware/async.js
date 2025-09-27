// Async handler to wrap each route to handle async/await errors
exports.asyncHandler = (fn) => (req, res, next) => {
    return Promise.resolve(fn(req, res, next)).catch(next);
};
