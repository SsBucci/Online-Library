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

  return (
    <div className="p-8 flex flex-col items-center">
      <h2 className="text-2xl mb-4">{book.title} by {book.author}</h2>
      <Document file={book.bookUrl} onLoadSuccess={({ numPages }) => setNumPages(numPages)}>
        <Page pageNumber={pageNumber} />
      </Document>
      <p className="mt-4">
        Page {pageNumber} of {numPages}
      </p>
      <div className="flex mt-2">
        <button onClick={() => setPageNumber(Math.max(1, pageNumber - 1))} className="mr-2">Previous</button>
        <button onClick={() => setPageNumber(Math.min(numPages, pageNumber + 1))}>Next</button>
      </div>
    </div>
  );
};

export default Reader;