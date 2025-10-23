const Sequelize = require('sequelize');
const sequelize = require('../config/db');

const User = require('./user')(sequelize);
const Customer = require('./customer')(sequelize);
const Address = require('./address')(sequelize);
const Brand = require('./brand')(sequelize);
const Category = require('./category')(sequelize);
const Product = require('./product')(sequelize);
const Store = require('./store')(sequelize);
const ProductCategory = require('./productCategory')(sequelize);
const ProductStore = require('./productStore')(sequelize);
const Cart = require('./cart')(sequelize);
const CartItem = require('./cartItem')(sequelize);
const Order = require('./order')(sequelize);
const OrderItem = require('./orderItem')(sequelize);

// Associations
User.hasMany(Brand, { foreignKey: 'created_by' });
Brand.belongsTo(User, { foreignKey: 'created_by' });

Customer.hasMany(Address, { foreignKey: 'customer_id' });
Address.belongsTo(Customer, { foreignKey: 'customer_id' });

Product.belongsTo(Brand, { foreignKey: 'brand_id' });
Brand.hasMany(Product, { foreignKey: 'brand_id' });

Product.belongsToMany(Category, { through: ProductCategory, foreignKey: 'product_id' });
Category.belongsToMany(Product, { through: ProductCategory, foreignKey: 'category_id' });

Product.belongsToMany(Store, { through: ProductStore, foreignKey: 'product_id' });
Store.belongsToMany(Product, { through: ProductStore, foreignKey: 'store_id' });

Customer.hasOne(Cart, { foreignKey: 'customer_id' });
Cart.belongsTo(Customer, { foreignKey: 'customer_id' });
Cart.hasMany(CartItem, { foreignKey: 'cart_id' });
CartItem.belongsTo(Cart, { foreignKey: 'cart_id' });
Product.hasMany(CartItem, { foreignKey: 'product_id' });
CartItem.belongsTo(Product, { foreignKey: 'product_id' });

Order.belongsTo(Customer, { foreignKey: 'customer_id' });
Customer.hasMany(Order, { foreignKey: 'customer_id' });
Order.hasMany(OrderItem, { foreignKey: 'order_id' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id' });
Product.hasMany(OrderItem, { foreignKey: 'product_id' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id' });

module.exports = {
  sequelize,
  Sequelize,
  User,
  Customer,
  Address,
  Brand,
  Category,
  Product,
  Store,
  ProductCategory,
  ProductStore,
  Cart,
  CartItem,
  Order,
  OrderItem
};
