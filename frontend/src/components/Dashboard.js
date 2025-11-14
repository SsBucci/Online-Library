import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef(null);
  const observer = useRef();

  // Fetch categories with fallback
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/books/categories', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          timeout: 5000
        });
        setCategories(res.data);
      } catch (err) {
        console.error('Failed to load categories:', err.message);
        setCategories(['All', 'Classics', 'Fiction', 'Sci-Fi', 'Mystery']);
      }
    };
    fetchCategories();
  }, []);

  // Fetch books
  const fetchBooks = async (pageNum = 1, append = false) => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/books/popular', {
        params: { page: pageNum, limit: 8, category: selectedCategory },
        headers: { Authorization: `Bearer ${token}` },
      });
      const newBooks = res.data.books;
      setBooks(prev => append ? [...prev, ...newBooks] : newBooks);
      setHasMore(res.data.hasMore);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Reset on category change
  useEffect(() => {
    setBooks([]);
    setPage(1);
    setHasMore(true);
    fetchBooks(1, false);
  }, [selectedCategory]);

  // Initial load
  useEffect(() => {
    fetchBooks(1, false);
  }, []);

  // Infinite scroll
  const lastBookRef = useRef();
  useEffect(() => {
    if (loading || !hasMore) return;
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) setPage(prev => prev + 1);
    });
    if (lastBookRef.current) observer.current.observe(lastBookRef.current);
    return () => observer.current?.disconnect();
  }, [loading, hasMore, selectedCategory]);

  useEffect(() => {
    if (page > 1) fetchBooks(page, true);
  }, [page]);

  // Search suggestions
  useEffect(() => {
    const delay = setTimeout(async () => {
      if (search.trim()) {
        const token = localStorage.getItem('token');
        const res = await axios.get(`http://localhost:5000/api/books/search?q=${search}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSuggestions(res.data.slice(0, 5));
      } else {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(delay);
  }, [search]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

    return (
    <div className="page-container pb-10 relative">
      {/* Floating Search Bar */}
      <div className="sticky top-6 z-50 px-6 w-full">
        <div className="max-w-2xl mx-auto relative" ref={searchRef}>
          <input
            type="text"
            placeholder="Search books..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => setShowDropdown(true)}
            className="w-full px-6 py-4 rounded-full bg-white/90 backdrop-blur-lg border-2 border-white/40 text-gray-800 placeholder-gray-600 focus:outline-none focus:ring-4 focus:ring-indigo-400 text-lg shadow-2xl transition-all search-glow"
          />

          {/* SEARCH DROPDOWN */}
          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-3 bg-white rounded-xl shadow-xl border border-gray-300 overflow-hidden z-50 animate-fadeIn">
              {suggestions.length > 0 ? (
                suggestions.map((book) => (
                  <Link
                    key={book._id}
                    to={`/read/${book._id}`}
                    className="flex items-center p-3 hover:bg-gray-50 transition-all border-b border-gray-100 last:border-0"
                    onClick={() => {
                      setShowDropdown(false);
                      setSearch('');
                    }}
                  >
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-10 h-14 object-cover rounded mr-3 shadow-sm"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{book.title}</p>
                      <p className="text-sm text-gray-500">{book.author}</p>
                    </div>
                  </Link>
                ))
              ) : search.trim() ? (
                <p className="p-4 text-center text-gray-600">No results found</p>
              ) : (
                <p className="p-4 text-center text-gray-500 italic">Start typing to search...</p>
              )}
            </div>
          )}
        </div>

        {/* LOGOUT BUTTON – TOP RIGHT */}
        <button
          onClick={() => {
            localStorage.removeItem('token');
            window.location.href = '/';
          }}
          className="absolute top-0 right-6 bg-gradient-to-r from-red-500 to-pink-600 text-white font-semibold px-6 py-3 rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 logout-glow"
        >
          Logout
        </button>
      </div>

      {/* Category Buttons */}
      <div className="max-w-7xl mx-auto px-6 py-4">
        {categories.length === 0 ? (
          <div className="flex justify-center gap-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 w-24 bg-white/20 backdrop-blur-sm rounded-full animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`category-btn ${
                  selectedCategory === cat ? 'category-btn active' : 'category-btn inactive'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Books Grid */}
      <div className="max-w-7xl mx-auto p-6 flex-1">
        <h2 className="text-3xl font-bold text-center mb-8 text-white drop-shadow-lg">
          {selectedCategory === 'All' ? 'All Books' : selectedCategory}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {books.map((book, index) => (
            <Link
              key={book._id}
              to={`/read/${book._id}`}
              ref={index === books.length - 1 ? lastBookRef : null}
              className="group relative bg-white/95 backdrop-blur-sm rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden transform hover:-translate-y-1"
            >
              <div className="aspect-[3/4] w-full bg-gray-100">
                <img
                  src={book.coverUrl}
                  alt={book.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x400/6366f1/ffffff?text=No+Cover';
                  }}
                  loading="lazy"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-white">
                <h3 className="text-lg font-bold line-clamp-1">{book.title}</h3>
                <p className="text-sm opacity-90">{book.author}</p>
              </div>
              <div className="absolute top-2 right-2 bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                READ
              </div>
            </Link>
          ))}
        </div>

        {loading && (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-indigo-600"></div>
          </div>
        )}
        {!hasMore && books.length > 0 && (
          <p className="text-center text-white/80 py-8 text-lg">No more books in this category</p>
        )}
      </div>

      {/* Animation */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out; }
      `}</style>
    </div>
  );
};

export default Dashboard;