const { errorResponse } = require('../utils/apiResponse');

/**
 * Restricts access to specified roles
 * @param  {...string} roles - e.g. 'admin', 'owner', 'customer'
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 401, 'User must be authenticated');
    }

    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res,
        403,
        `Forbidden: Role '${req.user.role}' does not have permission to perform this action`
      );
    }

    next();
  };
};

module.exports = { requireRole };
