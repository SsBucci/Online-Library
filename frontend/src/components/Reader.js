import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Document, Page, pdfjs } from 'react-pdf';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const Reader = () => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);

  useEffect(() => {
    const fetchBook = async () => {
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5000/api/books/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBook(res.data);
    };
    fetchBook();
  }, [id]);

  if (!book) return <div>Loading...</div>;

  // frontend/src/components/Reader.js
    return (
    <div className="page-container">
        <div className="max-w-4xl mx-auto bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 mt-8">
        <h2 className="text-3xl font-bold text-indigo-900 mb-6 text-center">{book.title}</h2>
        <p className="text-center text-gray-600 mb-8">by {book.author}</p>
        {/* PDF Viewer */}
        <div className="border-2 border-gray-200 rounded-xl overflow-hidden">
            <Document file={book.bookUrl} onLoadSuccess={({ numPages }) => setNumPages(numPages)}>
            <Page pageNumber={pageNumber} className="w-full" />
            </Document>
        </div>
        {/* Controls */}
        <div className="flex justify-center items-center gap-4 mt-6">
            <button onClick={() => setPageNumber(Math.max(1, pageNumber - 1))} className="btn px-6">
            Previous
            </button>
            <span className="text-lg font-medium text-indigo-700">
            Page {pageNumber} of {numPages}
            </span>
            <button onClick={() => setPageNumber(Math.min(numPages, pageNumber + 1))} className="btn px-6">
            Next
            </button>
        </div>
        </div>
    </div>
    );
};

export default Reader;