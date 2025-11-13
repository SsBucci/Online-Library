const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  coverUrl: { type: String, required: true },
  bookUrl: { type: String, required: true }, // URL to PDF or content
});

module.exports = mongoose.model('Book', bookSchema);