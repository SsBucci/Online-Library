const https = require('https');
const http = require('http');
const express = require('express');
const jwt = require('jsonwebtoken'); // ✅ You forgot to import jwt
const Book = require('../models/Book');
const router = express.Router();

// ✅ Middleware to verify JWT
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    req.userId = decoded.id;
    next();
  });
};

// ✅ Proxy for external images (fixes CORS + redirect issues)
router.get('/proxy-image', (req, res) => {
  const url = req.query.url;
  if (!url) return res.status(400).send('No URL provided');

  const client = url.startsWith('https') ? https : http;

  client
    .get(url, (proxyRes) => {
      if (
        proxyRes.statusCode >= 300 &&
        proxyRes.statusCode < 400 &&
        proxyRes.headers.location
      ) {
        // ✅ Follow redirect properly
        return res.redirect(`/proxy-image?url=${encodeURIComponent(proxyRes.headers.location)}`);
      }

      res.setHeader(
        'Content-Type',
        proxyRes.headers['content-type'] || 'image/jpeg'
      );
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      proxyRes.pipe(res);
    })
    .on('error', (err) => {
      console.error('Proxy error:', err.message);
      res.status(500).send('Image load failed');
    });
});

// ✅ Get popular books
router.get('/popular', authMiddleware, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 8;
  const skip = (page - 1) * limit;
  const category = req.query.category;

  try {
    const filter = category && category !== 'All' ? { category } : {};
    const books = await Book.find(filter).skip(skip).limit(limit);
    const total = await Book.countDocuments(filter);
    const hasMore = skip + books.length < total;

    res.json({ books, hasMore });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Search books by title
router.get('/search', authMiddleware, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: 'Missing search query' });
    const books = await Book.find({ title: { $regex: q, $options: 'i' } });
    res.json(books);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Get single book by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET ALL CATEGORIES (NO AUTH NEEDED)
router.get('/categories', async (req, res) => {
  try {
    const categories = await Book.distinct('category');
    res.json(['All', ...new Set(categories)].sort());
  } catch (err) {
    console.error('Categories error:', err);
    res.status(500).json({ error: 'Failed to load categories' });
  }
});

module.exports = router;
