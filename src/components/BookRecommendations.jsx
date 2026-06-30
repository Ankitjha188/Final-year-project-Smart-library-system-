import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, onSnapshot } from "firebase/firestore";

function BookRecommendations({ currentBook }) {
  const [books, setBooks] = useState([]);

  const booksRef = collection(db, "books");

  useEffect(() => {
    const unsub = onSnapshot(booksRef, (snapshot) => {
      setBooks(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      );
    });

    return () => unsub();
  }, []);

  const getRecommendations = () => {
    if (!currentBook) return [];

    const currentTitle = currentBook.title?.toLowerCase() || "";
    const currentAuthor = currentBook.author?.toLowerCase() || "";

    return books
      .filter((book) => book.id !== currentBook.id)
      .map((book) => {
        let score = 0;

        const title = book.title?.toLowerCase() || "";
        const author = book.author?.toLowerCase() || "";

        if (title.includes(currentTitle.split(" ")[0])) score += 3;
        if (author === currentAuthor) score += 5;
        if (title.split(" ")[0] === currentTitle.split(" ")[0]) score += 2;

        return { ...book, score };
      })
      .filter((b) => b.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  };

  const recommendedBooks = getRecommendations();

  return (
    <div>
      {recommendedBooks.length === 0 ? (
        <p className="text-gray-400">No recommendations found</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-4">
          {recommendedBooks.map((book) => (
            <div
              key={book.id}
              className="bg-slate-800 p-3 rounded-xl border border-cyan-500/20"
            >
              <h3 className="text-white font-bold">{book.title}</h3>
              <p className="text-gray-400 text-sm">{book.author}</p>
              <p className="text-cyan-300 text-xs mt-2">
                AI Score: {book.score}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BookRecommendations;