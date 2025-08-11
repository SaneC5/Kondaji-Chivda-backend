const express = require("express");
const path = require("path");
const db = require("./db");
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcrypt');
const LocalStrategy = require('passport-local').Strategy;
const flash = require('connect-flash');
const multer  = require('multer');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../public/assets/img/product'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

// Email configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.ADMIN_EMAIL || '',
    pass: process.env.ADMIN_EMAIL_PASSWORD || ''
  }
});

const upload = multer({ storage });

const PORT = 3000;

app.use(express.json());
app.use((req, res, next) => {
if (req.originalUrl.startsWith('/api/')) {
res.setHeader('Content-Type', 'application/json');
}
next();
});
//for session
app.use(session({
  secret: 'yourSecretKey',
  resave: false,
  saveUninitialized: false
}));

app.use(flash());
app.use(passport.initialize());
app.use(passport.session());

app.use(express.urlencoded({ extended: true }));

passport.serializeUser((user, done) => {
  done(null, {
    id: user.id,
    role: user.role
  });
});

passport.deserializeUser(async (data, done) => {
  try {
    if (data.role === 'admin') {
      const [rows] = await db.query('SELECT * FROM users WHERE uid = ?', [data.id]);
      if (!rows.length) return done(null, false);
      return done(null, { ...rows[0], role: 'admin' });
    } else {
      const [rows] = await db.query('SELECT * FROM users WHERE uid = ?', [data.id]);
      if (!rows.length) return done(null, false);
      return done(null, { ...rows[0], role: 'user' });
    }
  } catch (err) {
    return done(err);
  }
});

// LOCAL STRATEGY FOR ADMIN LOGIN
passport.use(
  new LocalStrategy(
    { usernameField: 'email', passwordField: 'password' },
    async (email, password, done) => {
      try {
        const [rows] = await db.query(
          'SELECT uid, name, email, password, is_admin FROM users WHERE email = ?',
          [email]
        );
        if (!rows.length) {
          return done(null, false, { message: 'Incorrect email or password.' });
        }
        const user = rows[0];
        if (user.is_admin !== 1 || !user.password) {
          return done(null, false, { message: 'Not an admin or password not set.' });
        }
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
          return done(null, false, { message: 'Incorrect email or password.' });
        }
        return done(null, {
          id: user.uid,
          role: 'admin',
          name: user.name,
          email: user.email
        });
      } catch (err) {
        return done(err);
      }
    }
  )
);

//google strategy setup
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: '/auth/google/callback'
},
    async (accessToken, refreshToken, profile, done) => {
      const { id: googleId, displayName, emails, photos } = profile;
      try {
        const [rows] = await db.query('SELECT * FROM users WHERE uid = ?', [googleId]);
        if (!rows.length) {
          await db.query(
            'INSERT INTO users (uid, name, email, photo) VALUES (?, ?, ?, ?)',
            [googleId, displayName, emails[0].value, photos[0].value]
          );
        }
        return done(null, {
          id: googleId,
          role: 'user',
          name: displayName,
          email: emails[0].value,
          photo: photos[0].value
        });
      } catch (err) {
        return done(err);
      }
    }
  )
);

// MODIFIED: API key check - but skip for admin panel requests
function requireApiKey(req, res, next) {
  const header = req.get('x-api-key') || (req.get('Authorization')||'').replace(/^Bearer\s+/,'');
  
  // Skip API key check for admin panel authenticated requests
  if (req.isAuthenticated() && req.user.role === 'admin') {
    return next();
  }
  
  if (!header || header !== process.env.ADMIN_API_KEY) {
    if (req.originalUrl.startsWith('/api/')) {
      return res.status(401).json({ error: 'Invalid or missing API key' });
    }
    return res.redirect('/admin/login');
  }
  next();
}

// MIDDLEWARE SETUP
const ensureAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) return next();
  res.redirect('/auth/google?prompt=select_account');
};

const ensureAdmin = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return res.redirect('/admin/login');
  }
  if (req.user.role !== 'admin') {
    return res.status(403).send('Forbidden');
  }
  next();
};

// ADMIN LOGIN ROUTES
app.get('/admin/login', (req, res) => {
  const error = req.flash('error');
  res.sendFile(path.join(__dirname, '../public/admin/login.html'));
});

app.post(
  '/admin/login',
  passport.authenticate('local', {
    successRedirect: '/admin/index.html',
    failureRedirect: '/admin/login',
    failureFlash: true
  })
);

// ADMIN STATIC FILES - Protected by admin authentication only
app.use(
  '/admin',
  ensureAdmin,
  express.static(path.join(__dirname, '../public/admin'))
);

// ADMIN API ROUTES - Protected by admin authentication (API key skipped for authenticated admins)
app.use('/api/admin', requireApiKey, ensureAdmin);

// Admin logout
app.get('/admin/logout', (req, res) => {
  req.logout(err => {
    if (err) return next(err);
    req.session.destroy(() => {
      res.redirect('/admin/login');
    });
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// ADMIN API ROUTES
// ═══════════════════════════════════════════════════════════════════════════════

//FOR USERS
app.get('/api/admin/users', ensureAdmin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT uid, name, email, is_admin FROM users');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/api/admin/users/:uid', ensureAdmin, async (req, res) => {
  const uid = req.params.uid;
  try {
    await db.query('DELETE FROM users WHERE uid = ?', [uid]);
    return res.json({ message: 'User deleted' });
  } catch (err) {
    console.error('Delete user error:', err);
    return res.status(500).json({ error: 'Database error' });
  }
});

// FOR PRODUCTS
app.get('/api/admin/products', ensureAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, name, price, weight, main_image, thumbnails, short_desc, long_desc, category_key, stock 
      FROM products ORDER BY id
    `);

    rows.forEach(r => {
      if (typeof r.thumbnails === 'string') {
        try { r.thumbnails = JSON.parse(r.thumbnails); }
        catch { r.thumbnails = []; }
      } else if (!Array.isArray(r.thumbnails)) {
        r.thumbnails = [];
      }
    });

    res.json(rows);
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ error: 'DB error' });
  }
});

app.get('/api/admin/products/:id', ensureAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query(
      'SELECT * FROM products WHERE id = ?', 
      [id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = rows[0];
    
    const raw = product.thumbnails;
    let thumbs;
    if (Array.isArray(raw)) {
      thumbs = raw;
    } else if (typeof raw === 'string') {
      try {
        thumbs = JSON.parse(raw);
      } catch {
        thumbs = [];
      }
    } else {
      thumbs = [];
    }
    
    product.thumbnails = thumbs;

    return res.json(product);
  } catch (err) {
    console.error('Admin GET product by ID failed:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Helper function to generate slug from name
function generateSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

app.post(
  '/api/admin/products',
  ensureAdmin,
  upload.fields([
    { name: 'main_image', maxCount: 1 },
    { name: 'thumbnails', maxCount: 5 }
  ]),
  async (req, res) => {
    const { name, price, weight, short_desc, long_desc, category_key, stock } = req.body;

    if (!name || !price || !weight || !short_desc || !long_desc || !category_key) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const stockNumber = parseInt(stock || 0);
    if (isNaN(stockNumber) || stockNumber < 0) {
      return res.status(400).json({ error: 'Stock must be a non-negative number' });
    }

    if (!req.files?.main_image?.[0]) {
      return res.status(400).json({ error: 'Main image is required' });
    }

    const mainImageFilename = req.files.main_image[0].filename;
    const thumbnails = (req.files.thumbnails || []).map(f => f.filename);
    const slug = generateSlug(name);

    try {
      await db.query(
        `INSERT INTO products 
           (name, slug, price, weight, main_image, thumbnails, short_desc, long_desc, category_key, stock)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          name, slug, price, weight,
          mainImageFilename,
          JSON.stringify(thumbnails),
          short_desc, long_desc, category_key, stockNumber
        ]
      );
      res.json({ message: 'Product created successfully' });
    } catch (err) {
      console.error('Create product error:', err);
      if (err.code === 'ER_DUP_ENTRY') {
        res.status(400).json({ error: 'Product with this name already exists' });
      } else {
        res.status(500).json({ error: 'Database error' });
      }
    }
  }
);

app.put(
  '/api/admin/products/:id',
  ensureAdmin,
  upload.fields([
    { name: 'main_image', maxCount: 1 },
    { name: 'thumbnails', maxCount: 5 }
  ]),
  async (req, res) => {
    const { name, price, weight, short_desc, long_desc, category_key, stock } = req.body;
    const productId = req.params.id;
    
    if (!name || !price || !weight || !short_desc || !long_desc || !category_key) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const stockNumber = parseInt(stock || 0);
    if (isNaN(stockNumber) || stockNumber < 0) {
      return res.status(400).json({ error: 'Stock must be a non-negative number' });
    }

    let mainImageFilename = req.body.existing_main_image;
    let thumbnails = JSON.parse(req.body.existing_thumbnails || '[]');

    if (req.files?.main_image?.[0]) {
      mainImageFilename = req.files.main_image[0].filename;
    }
    if (req.files?.thumbnails?.length > 0) {
      thumbnails = req.files.thumbnails.map(f => f.filename);
    }

    const slug = generateSlug(name);

    try {
      await db.query(
        `UPDATE products
           SET name=?, slug=?, price=?, weight=?, main_image=?, thumbnails=?, short_desc=?, long_desc=?, category_key=?, stock=?
         WHERE id=?`,
        [
          name, slug, price, weight,
          mainImageFilename,
          JSON.stringify(thumbnails),
          short_desc, long_desc, category_key, stockNumber,
          productId
        ]
      );
      res.json({ message: 'Product updated successfully' });
    } catch (err) {
      console.error('Update product error:', err);
      if (err.code === 'ER_DUP_ENTRY') {
        res.status(400).json({ error: 'Product with this name already exists' });
      } else {
        res.status(500).json({ error: 'Database error' });
      }
    }
  }
);

app.put('/api/admin/products/:id/stock', ensureAdmin, async (req, res) => {
  const productId = req.params.id;
  const { stock } = req.body;
  
  if (stock === undefined || stock === null) {
    return res.status(400).json({ error: 'Stock quantity is required' });
  }
  
  const stockNumber = parseInt(stock);
  if (isNaN(stockNumber) || stockNumber < 0) {
    return res.status(400).json({ error: 'Stock must be a non-negative number' });
  }

  try {
    const [result] = await db.query(
      'UPDATE products SET stock = ? WHERE id = ?',
      [stockNumber, productId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json({ 
      message: `Stock updated to ${stockNumber} successfully`,
      stock: stockNumber 
    });
  } catch (err) {
    console.error('Update stock error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/api/admin/products/:id', ensureAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM products WHERE id=?', [req.params.id]);
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ error: 'Database error' });
  }
});

//FOR THE ORDERS
app.get('/api/admin/orders', ensureAdmin, async (req, res) => {
  const status = req.query.status || 'Pending';
  try {
    const [rows] = await db.query(`
      SELECT 
        o.id, o.uid, u.name AS customer_name, o.address_id, o.total, o.status, o.placed_at,
        o.cancel_reason, o.cancelled_at,
        a.fullname, a.flat, a.area, a.city, a.state, a.pincode
      FROM orders o
      JOIN users u ON o.uid = u.uid
      JOIN addresses a ON o.address_id = a.id
      WHERE o.status = ?
      ORDER BY o.placed_at DESC
    `, [status]);
    
    const result = await Promise.all(rows.map(async o => {
      const [items] = await db.query(`
        SELECT oi.product_id, oi.quantity, oi.price, p.name, p.main_image AS image
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `, [o.id]);
      return { ...o, items };
    }));
    res.json(result);
  } catch (err) {
    console.error('Fetch orders error:', err);
    res.status(500).json({ error: 'DB error' });
  }
});

app.put('/api/admin/orders/:id/status', ensureAdmin, async (req, res) => {
  const orderId = req.params.id;
  const { status } = req.body;
  if (!['Pending','Shipped','Delivered','Cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  try {
    await db.query(`UPDATE orders SET status = ? WHERE id = ?`, [status, orderId]);
    res.json({ message: 'Order status updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

//FOR THE REVIEW
app.get('/api/admin/reviews', ensureAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.id, r.product_id, p.name AS product_name, r.reviewer_name, r.email, r.place, r.rating, r.message, r.created_at
      FROM reviews r
      JOIN products p ON r.product_id = p.id
      ORDER BY r.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

app.delete('/api/admin/reviews/:id', ensureAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM reviews WHERE id = ?', [req.params.id]);
    res.json({ message: 'Review deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

//FOR DISTRIBUTOR
app.get('/api/admin/distributors', ensureAdmin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM distributors ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

//=================FOR THE EMAIL DISTRIBUTOR===========================================================================
// Email templates
const emailTemplates = {
  approved: (distributorName) => ({
    subject: 'Distributor Application Approved - Kondaji',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #28a745;">Congratulations! Your Distributor Application Has Been Approved</h2>
        <p>Dear ${distributorName},</p>
        <p>We are pleased to inform you that your application to become a distributor for Kondaji has been <strong>approved</strong>!</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3>Next Steps:</h3>
          <ul>
            <li>Our team will contact you within 2-3 business days</li>
            <li>You will receive detailed information about our distributor program</li>
            <li>We'll discuss territory allocation and pricing structure</li>
          </ul>
        </div>
        
        <p>Thank you for your interest in partnering with us. We look forward to a successful business relationship.</p>
        
        <p>Best regards,<br>
        <strong>Kondaji Team</strong><br>
        Email: support@kondaji.com<br>
        Phone: +91-9420512345</p>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="font-size: 12px; color: #666;">
          This is an automated message. Please do not reply to this email.
        </p>
      </div>
    `
  }),
  
  denied: (distributorName, reason = '') => ({
    subject: 'Distributor Application Status - Kondaji',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc3545;">Distributor Application Update</h2>
        <p>Dear ${distributorName},</p>
        <p>Thank you for your interest in becoming a distributor for Kondaji.</p>
        
        <p>After careful consideration, we regret to inform you that we are unable to proceed with your distributor application at this time.</p>
        
        ${reason ? `
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3>Reason:</h3>
          <p>${reason}</p>
        </div>
        ` : ''}
        
        <p>We encourage you to apply again in the future as our requirements may change.</p>
        
        <p>Thank you for your understanding.</p>
        
        <p>Best regards,<br>
        <strong>Kondaji Team</strong><br>
        Email: support@kondaji.com<br>
        Phone: +91-9420512345</p>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="font-size: 12px; color: #666;">
          This is an automated message. Please do not reply to this email.
        </p>
      </div>
    `
  })
};

// Function to send email
async function sendDistributorStatusEmail(distributorData, status, reason = '') {
  try {
    const template = status === 'Approved' 
      ? emailTemplates.approved(distributorData.full_name)
      : emailTemplates.denied(distributorData.full_name, reason);

    const mailOptions = {
      from: process.env.ADMIN_EMAIL || 'your-admin-email@gmail.com',
      to: distributorData.email,
      subject: template.subject,
      html: template.html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error.message };
  }
}
//========EMAIL DISTRIBUTOR END=====================================================================


app.put('/api/admin/distributors/:id/status', ensureAdmin, async (req, res) => {
  const { status, reason } = req.body; // Add reason field for denial
  const distributorId = req.params.id;
  
  if (!['Pending','Approved','Denied'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  
  try {
    // First get the distributor data for email
    const [distributorRows] = await db.query(
      'SELECT full_name, email FROM distributors WHERE id = ?', 
      [distributorId]
    );
    
    if (!distributorRows.length) {
      return res.status(404).json({ error: 'Distributor not found' });
    }
    
    const distributorData = distributorRows[0];
    
    // Update the status in database
    await db.query(
      'UPDATE distributors SET status = ? WHERE id = ?', 
      [status, distributorId]
    );
    
    // Send email notification (don't wait for it to complete)
    if (status === 'Approved' || status === 'Denied') {
      sendDistributorStatusEmail(distributorData, status, reason)
        .then(result => {
          if (result.success) {
            console.log(`Email sent to ${distributorData.email} for ${status} status`);
          } else {
            console.error(`Failed to send email to ${distributorData.email}:`, result.error);
          }
        })
        .catch(err => {
          console.error('Email sending error:', err);
        });
    }
    
    res.json({ 
      message: 'Distributor status updated',
      emailSent: status === 'Approved' || status === 'Denied'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

//FOR CONTACT FORM
app.get('/api/admin/contacts', ensureAdmin, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM contacts ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});

app.delete('/api/admin/contacts/:id', ensureAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM contacts WHERE id = ?', [req.params.id]);
    res.json({ message: 'Contact entry deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});







// -------FOR ADMIN COMPLETE=================================================================================

// ─── ADDRESSES & ORDERS API ────────────────────────────────────────────

// 1) Fetch saved addresses
app.get('/api/addresses', (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json([]);
  db.query('SELECT * FROM addresses WHERE uid = ?', [req.user.uid])
    .then(([rows]) => res.json(rows))
    .catch(() => res.status(500).json({ error: 'DB error' }));
});

// 2) Add a new address, enforce required fields + max 3 addresses
app.post('/api/addresses', async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Login required' });
  }

  // Extract and validate required fields
  const {
    label, fullname, phone,
    flat, area, landmark,
    pincode, city, state, country
  } = req.body;

  // Server‐side validation: none of these can be blank/null
  if (!label || !fullname || !phone || !flat || !area ||
      !pincode || !city || !state || !country) {
    return res.status(400).json({ error: 'All required fields must be filled.' });
  }

  try {
    const uid = req.user.uid;

    // 2a) Count how many addresses this user has
    const [countRows] = await db.query(
      'SELECT COUNT(*) AS cnt FROM addresses WHERE uid = ?', [uid]
    );
    const cnt = countRows[0].cnt;

    if (cnt >= 3) {
      // If 3 or more, delete the oldest one first
      await db.query(
        `DELETE FROM addresses 
         WHERE id IN (
           SELECT id FROM (
             SELECT id FROM addresses 
             WHERE uid = ? 
             ORDER BY created_at ASC 
             LIMIT 1
           ) AS t
        )`, [uid]
      );
    }

    // 2b) Now insert the new address
    const [result] = await db.query(
      `INSERT INTO addresses
        (uid, label, fullname, phone, flat, area, landmark, pincode, city, state, country)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [uid, label, fullname, phone, flat, area, landmark, pincode, city, state, country]
    );

    return res.status(201).json({ id: result.insertId });
  } catch (err) {
    console.error('Address insert error:', err);
    return res.status(500).json({ error: 'DB error' });
  }
});

// 3) Delete an address by ID (only if it belongs to this user)
app.delete('/api/addresses/:id', async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Login required' });
  }
  const uid = req.user.uid;
  const addrId = req.params.id;

  try {
    // Ensure this address belongs to the user
    const [rows] = await db.query(
      'SELECT uid FROM addresses WHERE id = ?', [addrId]
    );
    if (!rows.length || rows[0].uid !== uid) {
      return res.status(403).json({ error: 'Cannot delete this address' });
    }

    // Delete it
    await db.query('DELETE FROM addresses WHERE id = ?', [addrId]);
    return res.json({ message: 'Address deleted' });
  } catch (err) {
    console.error('Delete address error:', err);
    return res.status(500).json({ error: 'DB error' });
  }
});

// 3) Place an order (decrement stock per item)
app.post('/api/orders', async (req, res) => {
  if (!req.isAuthenticated()) 
    return res.status(401).json({ error: 'Login required' });

  const { address_id } = req.body;
  const uid = req.user.uid; // ← FIXED: Use req.user.uid instead of req.user.id

  try {
    // 1) Fetch all cart items
    const [cartItems] = await db.query(`
      SELECT p.id AS product_id, ci.quantity, p.price, p.stock
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.uid = ?
    `, [uid]);

    if (!cartItems.length) 
      return res.status(400).json({ error: 'Cart is empty' });

    // 2) Check stock for every item again (in case something changed)
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        return res
          .status(400)
          .json({ error: `Product ID ${item.product_id} has only ${item.stock} left.` });
      }
    }

    // 3) Compute totals
    let subtotal = 0;
    cartItems.forEach(i => subtotal += i.price * i.quantity);
    const shippingFee = 10.00;
    const total = subtotal + shippingFee;

    // 4) Insert into orders
    const [{ insertId: orderId }] = await db.query(
      'INSERT INTO orders (uid, address_id, total) VALUES (?, ?, ?)',
      [uid, address_id, total]
    );

    // 5) For each cart item: decrement stock & insert into order_items
    for (const item of cartItems) {
      // 5a) Subtract from stock
      await db.query(
        'UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );

      // 5b) Insert into order_items
      await db.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
    }

    // 6) Clear the cart
    await db.query('DELETE FROM cart_items WHERE uid = ?', [uid]);

    // 7) Return success
    return res.status(201).json({ orderId });
  } catch (err) {
    console.error('Order placement error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});


// POST /api/orders/:id/cancel
app.post('/api/orders/:id/cancel', async (req, res) => {
  if (!req.isAuthenticated()) 
    return res.status(401).json({ error: 'Not logged in' });

  const orderId = req.params.id;
  const { reason } = req.body;
  if (!reason || !reason.trim())
    return res.status(400).json({ error: 'Reason required' });

  try {
    await db.query(
      `UPDATE orders 
         SET status = 'Cancelled', cancel_reason = ?, cancelled_at = NOW() 
       WHERE id = ? AND uid = ?`,
      [reason.trim(), orderId, req.user.uid] // ← FIXED: Use req.user.uid
    );
    res.json({ message: 'Order cancelled' });
  } catch (err) {
    console.error('Cancel order error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});



// 4) Fetch order details for confirmation
app.get('/api/orders/:id', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json(null);
  const orderId = req.params.id;

  try {
    const [[order]] = await db.query(
      'SELECT * FROM orders WHERE id = ? AND uid = ?',
      [orderId, req.user.uid] // ← FIXED: Use req.user.uid
    );
    if (!order) return res.status(404).json(null);

    const [items] = await db.query(
      `SELECT oi.product_id, oi.quantity, oi.price, p.name, p.main_image AS image
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [orderId]
    );

    const [[address]] = await db.query(
      'SELECT * FROM addresses WHERE id = ?',
      [order.address_id]
    );

    res.json({ order, items, address });
  } catch (err) {
    console.error('Fetch order error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/orders/:id  → cancel / remove an order
app.delete('/api/orders/:id', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Not logged in' });
  const uid = req.user.uid; // ← FIXED: Use req.user.uid
  const orderId = req.params.id;
  const { reason } = req.body;

  if (!reason || reason.trim().length === 0) {
    return res.status(400).json({ error: 'Cancellation reason required.' });
  }

  try {
    // verify ownership
    const [[orderRow]] = await db.query(
      'SELECT uid FROM orders WHERE id = ?',
      [orderId]
    );
    if (!orderRow) return res.status(404).json({ error: 'Order not found.' });
    if (orderRow.uid !== uid) return res.status(403).json({ error: 'Cannot cancel this order.' });

    // mark cancelled in orders instead of deleting rows
    await db.query(
      `UPDATE orders 
         SET status = 'Cancelled', cancel_reason = ?, cancelled_at = NOW() 
       WHERE id = ?`,
      [reason, orderId]
    );

    res.json({ message: 'Order cancelled.', orderId });
  } catch (err) {
    console.error('Error cancelling order:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── End Addresses & Orders API ─────────────────────────────────────────

// 2) protect checkout.html
app.get('/checkout.html', ensureAuthenticated, (req, res) => {
  res.sendFile(path.join(__dirname, '../public/checkout.html'));
});

// 3) all other static files
app.use(express.static(path.join(__dirname, '../public')));



// ─── API to get all products (include stock)
app.get("/api/products", async (req, res) => {
  try {
    // Pull stock along with everything else
    const [rows] = await db.query(
      "SELECT id, name, price, weight, main_image, thumbnails, short_desc, long_desc, stock, category_key FROM products ORDER BY id"
    );
    rows.forEach((r) => {
      // parse thumbnails JSON as before
      if (typeof r.thumbnails === "string") {
        try {
          r.thumbnails = JSON.parse(r.thumbnails);
        } catch (e) {
          r.thumbnails = [];
        }
      } else if (!Array.isArray(r.thumbnails)) {
        r.thumbnails = [];
      }
    });
    res.json(rows);
  } catch (err) {
    console.error("❌ Database error:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// ─── PUBLIC: GET ONE PRODUCT BY ID ─────────────────────────────────────────
app.get("/api/products/:id", async (req, res) => {
  const productId = req.params.id;
  try {
    const [[p]] = await db.query(
      "SELECT id, name, price, weight, main_image, thumbnails, short_desc, long_desc, category_key, stock FROM products WHERE id = ?",
      [productId]
    );
    if (!p) {
      return res.status(404).json({ error: "Product not found" });
    }
    // parse thumbnails if necessary
    if (typeof p.thumbnails === "string") {
      try {
        p.thumbnails = JSON.parse(p.thumbnails);
      } catch {
        p.thumbnails = [];
      }
    } else if (!Array.isArray(p.thumbnails)) {
      p.thumbnails = [];
    }
    return res.json(p);
  } catch (err) {
    console.error("Error fetching single product:", err);
    return res.status(500).json({ error: "Server error" });
  }
});


// GET cart items for logged-in user
app.get('/api/cart', async (req, res) => {
  if (!req.isAuthenticated()) return res.json([]);
  const uid = req.user.uid; // ← FIXED: Use req.user.uid
  try {
    const [rows] = await db.query(`
      SELECT ci.*, p.name, p.main_image AS image, p.price, p.weight
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.uid = ?
    `, [uid]);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching cart:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST add to cart (now checks stock)
app.post('/api/cart', async (req, res) => {
  if (!req.isAuthenticated()) 
    return res.status(401).json({ error: 'Not logged in' });

  const uid = req.user.uid; // ← FIXED: Use req.user.uid
  const { product_id, quantity } = req.body;

  try {
    // 1) Fetch current stock for this product
    const [[prod]] = await db.query(
      'SELECT stock FROM products WHERE id = ?', 
      [product_id]
    );
    if (!prod) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // 2) If not enough stock, return a 400 with message
    if (prod.stock < quantity) {
      return res
        .status(400)
        .json({ error: `Only ${prod.stock} left in stock` });
    }

    // 3) Check if user already has this item in cart
    const [[existing]] = await db.query(
      'SELECT quantity FROM cart_items WHERE uid = ? AND product_id = ?', 
      [uid, product_id]
    );

    if (existing) {
      const newQty = existing.quantity + quantity;
      // If combined quantity exceeds stock, reject
      if (newQty > prod.stock) {
        const avail = prod.stock - existing.quantity;
        return res
          .status(400)
          .json({ error: `Cannot add ${quantity}. Only ${avail} more available.` });
      }
      // Otherwise update cart quantity
      await db.query(
        'UPDATE cart_items SET quantity = ? WHERE uid = ? AND product_id = ?', 
        [newQty, uid, product_id]
      );
    } else {
      // Insert new cart item
      await db.query(
        'INSERT INTO cart_items (uid, product_id, quantity) VALUES (?, ?, ?)', 
        [uid, product_id, quantity]
      );
    }

    return res.json({ message: 'Item added to cart' });
  } catch (err) {
    console.error('Add to cart error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/cart/:productId    ← set exact quantity
app.put('/api/cart/:productId', async (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Not logged in' });
  }
  const uid = req.user.uid; // ← FIXED: Use req.user.uid
  const productId = req.params.productId;
  const { quantity } = req.body;

  if (quantity < 1) {
    return res.status(400).json({ error: 'Quantity must be >= 1' });
  }

  try {
    // If the item exists, update its quantity
    const [[existing]] = await db.query(
      'SELECT id FROM cart_items WHERE uid = ? AND product_id = ?',
      [uid, productId]
    );

    if (existing) {
      await db.query(
        'UPDATE cart_items SET quantity = ? WHERE id = ?',
        [quantity, existing.id]
      );
      return res.json({ message: 'Quantity updated' });
    } else {
      // Or insert fresh
      await db.query(
        'INSERT INTO cart_items (uid, product_id, quantity) VALUES (?, ?, ?)',
        [uid, productId, quantity]
      );
      return res.status(201).json({ message: 'Item added' });
    }
  } catch (err) {
    console.error('Error setting cart quantity:', err);
    res.status(500).json({ error: 'Server error' });
  }
});



// DELETE cart item
app.delete('/api/cart/:productId', async (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ error: 'Not logged in' });
  const uid = req.user.uid; // ← FIXED: Use req.user.uid
  const { productId } = req.params;
  try {
    await db.query('DELETE FROM cart_items WHERE uid = ? AND product_id = ?', [uid, productId]);
    res.json({ message: 'Item removed' });
  } catch (err) {
    console.error('Delete cart item error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});



app.get('/api/products/:id/reviews', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query(
      `SELECT reviewer_name, place, rating, message, DATE_FORMAT(created_at, '%d %M %Y') AS date
       FROM reviews
       WHERE product_id = ?
       ORDER BY created_at DESC`,
      [id]
    );
    res.json(rows);
  } catch (err) {
    console.error('❌ Review fetch error:', err);
    res.status(500).json({ error: 'Could not fetch reviews' });
  }
});

app.post(
  '/api/products/:id/reviews',
  ensureAuthenticated,             // ← only logged-in users get here
  async (req, res) => {
    const productId = req.params.id;
    const { name, email, message, rating } = req.body;

    // you can trust req.user now if you want to record who posted it
    if (!name || !email || !message || !rating) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    try {
      await db.query(
        `INSERT INTO reviews 
           (product_id, reviewer_name, email, place, rating, message)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [productId, name, email, 'Online', rating, message]
      );
      res.status(201).json({ message: 'Review saved successfully' });
    } catch (err) {
      console.error('Error saving review:', err);
      res.status(500).json({ error: 'Database error' });
    }
  }
);



//authentication routes
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/auth/google/callback',
  passport.authenticate('google', {
    successRedirect: '/',      // or wherever you want to redirect after login
    failureRedirect: '/login'  // create a /login page or redirect to index
  })
);

app.get('/logout', (req, res) => {
  req.logout(err => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/');
  });
});

app.get('/api/user', (req, res) => {
  if (req.isAuthenticated()) {
    res.json(req.user);
  } else {
    res.json(null);
  }
});


// Protect this route so only authenticated users can register
app.post('/api/distributors', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Not logged in' });
  }

  const {
    uid,
    full_name,
    email,
    phone_number,
    company_name,
    business_type,
    business_address,
    experience,
    currently_distributing,
    additional_info
  } = req.body;

  // Simple validation
  if (!full_name || !email || !phone_number || !company_name || !business_type || !business_address || !experience || !currently_distributing) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.query(
    `INSERT INTO distributors 
      (uid, full_name, email, phone_number, company_name, business_type,
       business_address, experience, currently_distributing, additional_info)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      uid, full_name, email, phone_number, company_name,
      business_type, business_address, experience,
      currently_distributing, additional_info || null
    ]
  )
    .then(() => res.json({ message: 'Distributor record saved.' }))
    .catch(err => {
      console.error('Distributor save error:', err);
      res.status(500).json({ error: 'Database error' });
    });
});

//Contact form
app.post('/api/contact', async (req, res) => {
  const { 'ul-contact-name': fullname, 
          'ul-contact-email': email, 
          'ul-contact-phone': phone, 
          'jo-contact-subject': subject, 
          'ul-contact-message': message 
        } = req.body;

  // simple server-side validation
  if (!fullname || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are required.' });
  }

  try {
    await db.query(
      `INSERT INTO contacts 
         (fullname, email, phone, subject, message) 
       VALUES (?, ?, ?, ?, ?)`,
      [fullname, email, phone || null, subject || null, message]
    );
    return res.json({ success: true, message: 'Thank you for reaching out! We will get back to you soon.' });
  } catch (err) {
    console.error('Contact form DB error:', err);
    return res.status(500).json({ error: 'Server error. Please try again later.' });
  }
});



// Start the server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
