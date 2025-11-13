require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');

const app = express();
app.use(express.json());
app.use(cors({
  origin: 'http://localhost:3000'
}));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Seed real books with PROXIED cover URLs
const Book = require('./models/Book');
(async () => {
  await Book.deleteMany({});
  const base = 'http://localhost:5000/api/books/proxy-image?url=';

  await Book.insertMany([
    {
      title: "Pride and Prejudice",
      author: "Jane Austen",
      coverUrl: `${base}${encodeURIComponent('https://www.gutenberg.org/cache/epub/1342/pg1342.cover.medium.jpg')}`,
      bookUrl: "https://www.gutenberg.org/ebooks/1342.pdf.utf-8"
    },
    {
      title: "The Great Gatsby",
      author: "F. Scott Fitzgerald",
      coverUrl: `${base}${encodeURIComponent('https://www.gutenberg.org/cache/epub/64317/pg64317.cover.medium.jpg')}`,
      bookUrl: "https://www.gutenberg.org/ebooks/64317.pdf.utf-8"
    },
    {
      title: "1984",
      author: "George Orwell",
      coverUrl: `${base}${encodeURIComponent('https://www.gutenberg.org/cache/epub/30/pg30.cover.medium.jpg')}`,
      bookUrl: "https://www.gutenberg.org/ebooks/30.pdf.utf-8"
    },
    {
      title: "Moby-Dick",
      author: "Herman Melville",
      coverUrl: `${base}${encodeURIComponent('https://www.gutenberg.org/cache/epub/2701/pg2701.cover.medium.jpg')}`,
      bookUrl: "https://www.gutenberg.org/ebooks/2701.pdf.utf-8"
    },
    {
      title: "War and Peace",
      author: "Leo Tolstoy",
      coverUrl: `${base}${encodeURIComponent('https://www.gutenberg.org/cache/epub/2600/pg2600.cover.medium.jpg')}`,
      bookUrl: "https://www.gutenberg.org/ebooks/2600.pdf.utf-8"
    },
    {
      title: "Crime and Punishment",
      author: "Fyodor Dostoevsky",
      coverUrl: `${base}${encodeURIComponent('https://www.gutenberg.org/cache/epub/2554/pg2554.cover.medium.jpg')}`,
      bookUrl: "https://www.gutenberg.org/ebooks/2554.pdf.utf-8"
    },
    {
      title: "The Odyssey",
      author: "Homer",
      coverUrl: `${base}${encodeURIComponent('https://www.gutenberg.org/cache/epub/1727/pg1727.cover.medium.jpg')}`,
      bookUrl: "https://www.gutenberg.org/ebooks/1727.pdf.utf-8"
    },
    {
      title: "Frankenstein",
      author: "Mary Shelley",
      coverUrl: `${base}${encodeURIComponent('https://www.gutenberg.org/cache/epub/84/pg84.cover.medium.jpg')}`,
      bookUrl: "https://www.gutenberg.org/ebooks/84.pdf.utf-8"
    }
  ]);
  console.log('8 books seeded with PROXIED covers');
})();
