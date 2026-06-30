import { useState } from "react";

function BookRecommendation() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);

  const searchBooks = async () => {
    if (!query) return;

    setLoading(true);

    try {
      // Google Books API (BEST FOR YOUR NEED)
      const res = await fetch(
        `https://www.googleapis.com/books/v1/volumes?q=${query}&maxResults=10`
      );

      const data = await res.json();

      const results = data.items.map((item) => {
        const info = item.volumeInfo;

        return {
          title: info.title,
          author: info.authors?.join(", "),
          publisher: info.publisher,
          rating: info.averageRating,
          thumbnail: info.imageLinks?.thumbnail,
        };
      });

      setBooks(results);
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  return (
    <div className="p-6 text-white">
      <h1 className="text-3xl text-cyan-400 mb-6">
        📚 Smart Book Recommendations
      </h1>

      <div className="flex gap-3 mb-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Python, Java, DSA..."
          className="w-full bg-slate-800 p-3 rounded"
        />

        <button
          onClick={searchBooks}
          className="bg-cyan-500 text-black px-4 rounded"
        >
          Search
        </button>
      </div>

      {loading && <p>Loading...</p>}

      <div className="grid md:grid-cols-2 gap-4">
        {books.map((b, i) => (
          <div
            key={i}
            className="bg-slate-900 p-4 rounded-xl border border-cyan-500/20"
          >
            {b.thumbnail && (
              <img src={b.thumbnail} className="w-20 mb-2" />
            )}

            <h2 className="text-lg font-bold">{b.title}</h2>
            <p>👨‍🏫 {b.author}</p>
            <p>🏢 {b.publisher}</p>
            <p>⭐ {b.rating || "No rating"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BookRecommendation;