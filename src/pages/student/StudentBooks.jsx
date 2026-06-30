import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { collection, onSnapshot } from "firebase/firestore";
import BookRecommendations from "../../components/BookRecommendations";

function StudentBooks() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedBook, setSelectedBook] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "books"), (snap) => {
      setBooks(
        snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
    });

    return () => unsub();
  }, []);

  const filteredBooks = books.filter(
    (book) =>
      book.title?.toLowerCase().includes(search.toLowerCase()) ||
      book.author?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="text-white">

      <h1 className="text-3xl font-bold text-cyan-400 mb-6">
        Available Books
      </h1>

      {/* SEARCH BAR */}
      <input
        type="text"
        placeholder="Search books by title or author..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md bg-slate-800 border border-cyan-500/20 p-3 rounded-xl text-white mb-6"
      />

      {/* BOOKS GRID */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">

        {filteredBooks.map((book) => (
          <div
            key={book.id}
            onClick={() => setSelectedBook(book)}
            className="bg-slate-800 p-4 rounded-xl cursor-pointer hover:bg-slate-700 transition border border-slate-700"
          >
            <h2 className="font-bold text-lg text-cyan-300">
              {book.title}
            </h2>

            <p className="text-gray-300 mt-2">
              Author: {book.author}
            </p>

            {book.isbn && (
              <p className="text-gray-400 text-sm">
                ISBN: {book.isbn}
              </p>
            )}

            <p
              className={`mt-2 font-semibold ${
                book.quantity > 0
                  ? "text-green-400"
                  : "text-red-400"
              }`}
            >
              Available: {book.quantity}
            </p>
          </div>
        ))}

      </div>

      {/* AI RECOMMENDATIONS */}
      {selectedBook && (
        <div className="mt-10 bg-slate-900 border border-cyan-500/20 rounded-2xl p-5">

          <h2 className="text-cyan-400 text-xl font-bold mb-2">
            🤖 AI Book Recommendations
          </h2>

          <p className="text-gray-400 mb-4">
            Based on:
            <span className="text-white ml-2">
              {selectedBook.title}
            </span>
          </p>

          <BookRecommendations currentBook={selectedBook} />
        </div>
      )}

    </div>
  );
}

export default StudentBooks;