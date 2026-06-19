const bcrypt = require('bcryptjs');
const db = require('../config/db');

const getDashboard = async (req, res) => {
  try {
    const [[{ totalUsers }]] = await db.query('SELECT COUNT(*) as totalUsers FROM users WHERE role != "system_admin"');
    const [[{ totalStores }]] = await db.query('SELECT COUNT(*) as totalStores FROM stores');
    const [[{ totalRatings }]] = await db.query('SELECT COUNT(*) as totalRatings FROM ratings');
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getUsers = async (req, res) => {
  const { name, email, address, role, sort, order } = req.query;
  const validSorts = ['name', 'email', 'address', 'role'];
  const sortCol = validSorts.includes(sort) ? sort : 'name';
  const sortOrder = order === 'desc' ? 'DESC' : 'ASC';

  let query = `
    SELECT u.id, u.name, u.email, u.address, u.role,
      COALESCE(AVG(r.rating), NULL) as avg_rating
    FROM users u
    LEFT JOIN stores s ON s.owner_id = u.id
    LEFT JOIN ratings r ON r.store_id = s.id
    WHERE u.role != 'system_admin'
  `;
  const params = [];

  if (name) { query += ' AND u.name LIKE ?'; params.push(`%${name}%`); }
  if (email) { query += ' AND u.email LIKE ?'; params.push(`%${email}%`); }
  if (address) { query += ' AND u.address LIKE ?'; params.push(`%${address}%`); }
  if (role) { query += ' AND u.role = ?'; params.push(role); }

  query += ` GROUP BY u.id ORDER BY u.${sortCol} ${sortOrder}`;

  try {
    const [users] = await db.query(query, params);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
        COALESCE(AVG(r.rating), NULL) as avg_rating
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE u.id = ?
       GROUP BY u.id`,
      [req.params.id]
    );
    if (!users.length) return res.status(404).json({ message: 'User not found' });
    res.json(users[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const createUser = async (req, res) => {
  const { name, email, password, address, role } = req.body;

  if (!name || name.length < 20 || name.length > 60)
    return res.status(400).json({ message: 'Name must be 20–60 characters' });
  if (!address || address.length > 400)
    return res.status(400).json({ message: 'Address max 400 characters' });
  if (!password || !/^(?=.*[A-Z])(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,16}$/.test(password))
    return res.status(400).json({ message: 'Password: 8–16 chars, 1 uppercase, 1 special character' });
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ message: 'Invalid email' });
  if (!['normal_user', 'system_admin', 'store_owner'].includes(role))
    return res.status(400).json({ message: 'Invalid role' });

  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) return res.status(409).json({ message: 'Email already exists' });

    const hashed = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashed, address, role]
    );
    res.status(201).json({ message: 'User created successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getStores = async (req, res) => {
  const { name, email, address, sort, order } = req.query;
  const validSorts = ['name', 'email', 'address', 'avg_rating'];
  const sortCol = validSorts.includes(sort) ? sort : 'name';
  const sortOrder = order === 'desc' ? 'DESC' : 'ASC';

  let query = `
    SELECT s.id, s.name, s.email, s.address,
      COALESCE(AVG(r.rating), 0) as avg_rating
    FROM stores s
    LEFT JOIN ratings r ON r.store_id = s.id
    WHERE 1=1
  `;
  const params = [];

  if (name) { query += ' AND s.name LIKE ?'; params.push(`%${name}%`); }
  if (email) { query += ' AND s.email LIKE ?'; params.push(`%${email}%`); }
  if (address) { query += ' AND s.address LIKE ?'; params.push(`%${address}%`); }

  query += ` GROUP BY s.id ORDER BY ${sortCol === 'avg_rating' ? 'avg_rating' : `s.${sortCol}`} ${sortOrder}`;

  try {
    const [stores] = await db.query(query, params);
    res.json(stores);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const createStore = async (req, res) => {
  const { name, email, address, owner_id } = req.body;
  if (!name || !email || !address) return res.status(400).json({ message: 'All fields required' });

  try {
    await db.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, owner_id || null]
    );
    res.status(201).json({ message: 'Store created successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getDashboard, getUsers, getUserById, createUser, getStores, createStore };
