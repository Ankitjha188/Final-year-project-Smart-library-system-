import { useState } from "react";

function StudentBookSearch() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchBooks = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setBooks([]);

    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?q=${query}`
      );

      const data = await res.json();

      if (!data.docs || data.docs.length === 0) {
        setError("No books found. Try another keyword.");
        setLoading(false);
        return;
      }

      const results = data.docs.slice(0, 12).map((book) => ({
        title: book.title || "No Title",
        author: book.author_name?.join(", ") || "Unknown Author",
        publisher: book.publisher?.[0] || "Unknown Publisher",
        year: book.first_publish_year || "N/A",
        isbn: book.isbn?.[0] || "N/A",
        thumbnail: book.cover_i
          ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
          : "",
      }));

      setBooks(results);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch books. Try again.");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-8">

      {/* HEADER */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-cyan-400">
          📚 Book Store Search
        </h1>
        <p className="text-gray-400 mt-2">
          Search and explore thousands of books online
        </p>
      </div>

      {/* SEARCH BAR */}
      <div className="flex justify-center mb-10">
        <div className="flex w-full max-w-2xl gap-2">

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Python, Java, AI, DSA..."
            className="
              flex-1
              bg-slate-800
              border border-white/10
              p-4
              rounded-xl
              text-white
              outline-none
              focus:border-cyan-400
            "
          />

          <button
            onClick={searchBooks}
            className="
              bg-cyan-500
              text-black
              px-6
              rounded-xl
              font-bold
              hover:bg-cyan-400
              transition
            "
          >
            Search
          </button>

        </div>
      </div>

      {/* LOADING */}
      {loading && (
        <p className="text-yellow-400 text-center mb-6">
          Searching books...
        </p>
      )}

      {/* ERROR */}
      {error && (
        <p className="text-red-400 text-center mb-6">
          {error}
        </p>
      )}

      {/* GRID RESULTS */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">

        {books.map((book, i) => (
          <div
            key={i}
            className="
              bg-slate-900
              border border-white/10
              rounded-2xl
              overflow-hidden
              hover:scale-105
              transition
              duration-300
              shadow-lg
              hover:shadow-cyan-500/20
            "
          >

            {/* IMAGE */}
            <div className="h-56 bg-slate-800 flex items-center justify-center">
              {book.thumbnail ? (
                <img
                  src={book.thumbnail}
                  alt="book"
                  className="h-full object-cover"
                />
              ) : (
                <span className="text-gray-500">No Image</span>
              )}
            </div>

            {/* CONTENT */}
            <div className="p-4 space-y-2">

              <h2 className="text-lg font-bold text-cyan-300 line-clamp-2">
                {book.title}
              </h2>

              <p className="text-sm text-gray-300">
                👤 {book.author}
              </p>

              <p className="text-sm text-gray-400">
                🏢 {book.publisher}
              </p>

              <div className="flex justify-between text-xs text-gray-500 mt-3">
                <span>📅 {book.year}</span>
                <span>ISBN: {book.isbn}</span>
              </div>

            </div>

          </div>
        ))}

      </div>
    </div>
  );
}

export default StudentBookSearch;