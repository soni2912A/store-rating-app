const db = require('../config/db');

const getMyStoreDashboard = async (req, res) => {
  try {
    const [stores] = await db.query(
      'SELECT id, name FROM stores WHERE owner_id = ?',
      [req.user.id]
    );
    if (!stores.length) return res.status(404).json({ message: 'No store found for this owner' });

    const storeId = stores[0].id;

    const [raters] = await db.query(
      `SELECT u.name, u.email, r.rating
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = ?`,
      [storeId]
    );

    const [[{ avg_rating }]] = await db.query(
      'SELECT COALESCE(AVG(rating), 0) as avg_rating FROM ratings WHERE store_id = ?',
      [storeId]
    );

    res.json({ store: stores[0], raters, avg_rating: parseFloat(avg_rating).toFixed(2) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getMyStoreDashboard };
