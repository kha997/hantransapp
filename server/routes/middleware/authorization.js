/**
 * Middleware để kiểm tra xem người dùng có vai trò phù hợp để thực hiện hành động hay không.
 * @param {string[]} roles - Mảng các vai trò được phép (ví dụ: ['admin', 'sales_manager']).
 */
const requireRole = (roles) => (req, res, next) => {
    // Kiểm tra xem req.user có tồn tại và có thuộc tính role không
    if (!req.user || !req.user.role) {
      return res.status(403).json({ success: false, error: 'Access denied. User role not found.' });
    }
  
    // Kiểm tra xem vai trò của người dùng có nằm trong danh sách các vai trò được phép không
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Access denied. You do not have permission for this action.' });
    }
  
    // Nếu hợp lệ, cho phép tiếp tục
    next();
  };
  
  module.exports = {
    requireRole,
  };