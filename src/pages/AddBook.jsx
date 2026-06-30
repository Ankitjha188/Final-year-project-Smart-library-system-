import { useState } from "react";
import { db } from "../firebase";
import { collection, addDoc } from "firebase/firestore";
import BarcodeScanner from "../components/BarcodeScanner";

function AddBook() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [quantity, setQuantity] = useState("");

  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(false);

  const booksRef = collection(db, "books");

  const fetchBookDetails = async (isbnValue) => {
    try {
      if (!isbnValue) return;

      setLoading(true);

      const cleanISBN = String(isbnValue).replace(/[^0-9X]/gi, "");

      const res = await fetch(
        `https://openlibrary.org/api/books?bibkeys=ISBN:${cleanISBN}&format=json&jscmd=data`
      );

      const data = await res.json();
      const bookData = data[`ISBN:${cleanISBN}`];

      if (bookData) {
        setTitle(bookData.title || "");

        setAuthor(
          bookData.authors?.length > 0
            ? bookData.authors[0].name
            : "Unknown Author"
        );
      }

      setLoading(false);
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await addDoc(booksRef, {
        title,
        author,
        isbn,
        quantity: Number(quantity),
        createdAt: new Date(),
      });

      setTitle("");
      setAuthor("");
      setIsbn("");
      setQuantity("");

      alert("Book added successfully!");
    } catch (error) {
      console.error(error);
    }

    setLoading(false);
  };

  const handleScan = (data) => {
    if (!data) return;

    const scannedValue =
      typeof data === "string" ? data : data?.text || data?.rawValue;

    if (!scannedValue) return;

    const cleanISBN = String(scannedValue).replace(/[^0-9X]/gi, "");

    setIsbn(cleanISBN);
    setShowScanner(false);

    fetchBookDetails(cleanISBN);
  };

  // 🔥 FIXED UNIFORM INPUT STYLE
  const inputStyle =
    "w-full h-12 bg-slate-800 px-3 rounded text-white outline-none border border-slate-700 focus:border-cyan-400";

  return (
    <div>
      <h1 className="text-4xl font-bold mb-8 text-cyan-400">
        Add New Book
      </h1>

      <div className="bg-slate-900/70 border border-cyan-500/20 p-8 rounded-3xl max-w-4xl">

        <form className="grid md:grid-cols-2 gap-6" onSubmit={handleSubmit}>

          {/* TITLE */}
          <input
            type="text"
            placeholder="Book Name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputStyle}
            required
          />

          {/* AUTHOR */}
          <input
            type="text"
            placeholder="Author Name"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className={inputStyle}
            required
          />

          {/* ISBN SECTION */}
          <div className="flex flex-col gap-2">

            <input
              type="text"
              placeholder="ISBN"
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
              className={inputStyle}
            />

            <div className="flex gap-2">

              <button
                type="button"
                onClick={() => setShowScanner(true)}
                className="bg-cyan-500 text-black px-3 py-2 rounded"
              >
                Scan
              </button>

              <button
                type="button"
                onClick={() => fetchBookDetails(isbn)}
                className="bg-green-500 text-black px-3 py-2 rounded"
              >
                Search
              </button>

            </div>
          </div>

          {/* QUANTITY (FIXED ALIGNMENT) */}
          <input
            type="number"
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className={inputStyle}
          />

          {/* SUBMIT */}
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-cyan-500 text-black px-6 py-3 rounded font-bold"
            >
              {loading ? "Processing..." : "Add Book"}
            </button>
          </div>

        </form>

        {/* SCANNER */}
        {showScanner && (
          <div className="mt-6">
            <BarcodeScanner onScan={handleScan} />
          </div>
        )}

      </div>
    </div>
  );
}

export default AddBook;