import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [search, setSearch] = useState('');
  const [books, setBooks] = useState([]);
  const [popularBooks, setPopularBooks] = useState([]);

  useEffect(() => {
    const fetchPopular = async () => {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/books/popular', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPopularBooks(res.data);
    };
    fetchPopular();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const res = await axios.get(`http://localhost:5000/api/books/search?q=${search}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setBooks(res.data);
  };

  return (
    <div className="p-8">
      <form onSubmit={handleSearch} className="mb-8 flex justify-center">
        <input
          type="text"
          placeholder="Search books..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-1/2 mr-2"
        />
        <button type="submit">Search</button>
      </form>
      <h2 className="text-2xl mb-4">Popular Books</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {popularBooks.map((book) => (
          <Link key={book._id} to={`/read/${book._id}`} className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition">
            <img
                src={book.coverUrl}
                alt={book.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x400/6366f1/ffffff?text=No+Cover';
                }}
                loading="lazy"
                />
            <h3 className="text-lg font-bold">{book.title}</h3>
            <p>{book.author}</p>
          </Link>
        ))}
      </div>
      {books.length > 0 && (
        <>
          <h2 className="text-2xl mt-8 mb-4">Search Results</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {popularBooks.map((book) => (
                <Link
                key={book._id}
                to={`/read/${book._id}`}
                className="group relative bg-white rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden transform hover:-translate-y-1"
                >
                {/* Cover Image */}
                <div className="aspect-w-3 aspect-h-4">
                    <img
                    src={book.coverUrl}
                    alt={book.title}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                </div>

                {/* Overlay Title */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-white">
                    <h3 className="text-lg font-bold line-clamp-1">{book.title}</h3>
                    <p className="text-sm opacity-90">{book.author}</p>
                </div>

                {/* Hover Ribbon */}
                <div className="absolute top-2 right-2 bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    READ
                </div>
                </Link>
            ))}
            </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;