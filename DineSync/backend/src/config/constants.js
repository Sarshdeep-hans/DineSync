/**
 * Application Constants and Enums
 */

const ROLES = {
  CUSTOMER: 'customer',
  OWNER: 'owner',
  ADMIN: 'admin'
};

const APPROVAL_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected'
};

const RESERVATION_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed'
};

const TABLE_LOCATIONS = [
  'Indoor',
  'Outdoor',
  'Rooftop',
  'Booth',
  'Bar',
  'Private Dining'
];

const MENU_CATEGORIES = [
  'Appetizer',
  'Main Course',
  'Dessert',
  'Beverage',
  'Side Dish',
  'Chef Special'
];

const DIETARY_TYPES = [
  'Veg',
  'Non-Veg',
  'Vegan',
  'Gluten-Free'
];

module.exports = {
  ROLES,
  APPROVAL_STATUS,
  RESERVATION_STATUS,
  TABLE_LOCATIONS,
  MENU_CATEGORIES,
  DIETARY_TYPES
};
