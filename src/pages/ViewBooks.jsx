import { useEffect, useState } from "react";
import { db } from "../firebase";

import {
  collection,
  onSnapshot,
  deleteDoc,
  doc,
  updateDoc,
  addDoc,
} from "firebase/firestore";

import BookRecommendations from "../components/BookRecommendations";

function ViewBooks() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");

  // AI STATE
  const [selectedBook, setSelectedBook] = useState(null);

  // EDIT STATES
  const [editBook, setEditBook] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    author: "",
    isbn: "",
    quantity: "",
  });

  // ISSUE STATES
  const [issueBook, setIssueBook] = useState(null);
  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");

  const booksRef = collection(db, "books");

  // FETCH BOOKS REALTIME
  useEffect(() => {
    const unsubscribe = onSnapshot(booksRef, (snapshot) => {
      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));
      setBooks(data);
    });

    return () => unsubscribe();
  }, []);

  // DELETE BOOK
  const deleteBook = async (id) => {
    await deleteDoc(doc(db, "books", id));
  };

  // EDIT OPEN
  const handleEditClick = (book) => {
    setEditBook(book);
    setEditForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      quantity: book.quantity,
    });
  };

  // UPDATE BOOK
  const handleUpdateBook = async () => {
    const bookRef = doc(db, "books", editBook.id);

    await updateDoc(bookRef, {
      title: editForm.title,
      author: editForm.author,
      isbn: editForm.isbn,
      quantity: Number(editForm.quantity),
    });

    setEditBook(null);
  };

  // ISSUE BOOK
  const handleIssueClick = (book) => {
    setIssueBook(book);
  };

  const issueBookHandler = async () => {
    await addDoc(collection(db, "issuedBooks"), {
      bookId: issueBook.id,
      title: issueBook.title,
      author: issueBook.author,
      isbn: issueBook.isbn,
      studentName,
      studentId,
      issueDate: new Date(),
      status: "issued",
    });

    await updateDoc(doc(db, "books", issueBook.id), {
      quantity: Number(issueBook.quantity) - 1,
    });

    setIssueBook(null);
    setStudentName("");
    setStudentId("");

    alert("Book Issued Successfully!");
  };

  // SEARCH
  const filteredBooks = books.filter(
    (book) =>
      (book.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (book.author || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-4xl font-bold text-cyan-400 mb-8 tracking-wider">
        Book Inventory
      </h1>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search Books..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md bg-slate-800 border border-cyan-500/20 p-3 rounded-xl text-white mb-6"
      />

      {/* TABLE */}
      <div className="bg-slate-900/70 border border-cyan-500/20 rounded-3xl overflow-x-auto">
        <table className="w-full min-w-[900px]">

          <thead>
            <tr className="bg-slate-800 text-cyan-300">
              <th className="p-4">Book</th>
              <th className="p-4">Author</th>
              <th className="p-4">ISBN</th>
              <th className="p-4">Quantity</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredBooks.map((book) => (
              <tr
                key={book.id}
                onClick={() => setSelectedBook(book)}
                className="border-t border-cyan-500/10 cursor-pointer hover:bg-slate-800/50"
              >

                <td className="p-4">{book.title}</td>
                <td className="p-4">{book.author}</td>
                <td className="p-4">{book.isbn}</td>
                <td className="p-4">{book.quantity}</td>

                <td className="p-4 space-x-2">

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleIssueClick(book);
                    }}
                    className="bg-yellow-500 px-3 py-1 rounded"
                  >
                    Issue
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditClick(book);
                    }}
                    className="bg-blue-500 px-3 py-1 rounded text-white"
                  >
                    Edit
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteBook(book.id);
                    }}
                    className="bg-red-500 px-3 py-1 rounded text-white"
                  >
                    Delete
                  </button>

                </td>
              </tr>
            ))}
          </tbody>

        </table>
      </div>

      {/* 🤖 AI RECOMMENDATION SECTION */}
      {selectedBook && (
        <div className="mt-10 p-5 bg-slate-900 border border-cyan-500/20 rounded-2xl">

          <h2 className="text-cyan-400 text-xl font-bold mb-2">
            AI Book Recommendations
          </h2>

          <p className="text-gray-400 mb-4">
            Based on: <span className="text-white">{selectedBook.title}</span>
          </p>

          <BookRecommendations currentBook={selectedBook} />
        </div>
      )}

      {/* ISSUE MODAL */}
      {issueBook && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center">
          <div className="bg-slate-900 p-6 rounded-2xl w-[400px] space-y-4">

            <h2 className="text-yellow-400 text-xl font-bold">Issue Book</h2>

            <input
              placeholder="Student Name"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full p-2 bg-slate-800 rounded"
            />

            <input
              placeholder="Student ID"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full p-2 bg-slate-800 rounded"
            />

            <button
              onClick={issueBookHandler}
              className="bg-green-500 w-full py-2 rounded"
            >
              Issue Book
            </button>

            <button
              onClick={() => setIssueBook(null)}
              className="bg-red-500 w-full py-2 rounded"
            >
              Cancel
            </button>

          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editBook && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center">
          <div className="bg-slate-900 p-6 rounded-2xl w-[400px] space-y-4">

            <h2 className="text-cyan-400 text-xl font-bold">Edit Book</h2>

            <input
              value={editForm.title}
              onChange={(e) =>
                setEditForm({ ...editForm, title: e.target.value })
              }
              className="w-full p-2 bg-slate-800 rounded"
            />

            <input
              value={editForm.author}
              onChange={(e) =>
                setEditForm({ ...editForm, author: e.target.value })
              }
              className="w-full p-2 bg-slate-800 rounded"
            />

            <input
              value={editForm.isbn}
              onChange={(e) =>
                setEditForm({ ...editForm, isbn: e.target.value })
              }
              className="w-full p-2 bg-slate-800 rounded"
            />

            <input
              type="number"
              value={editForm.quantity}
              onChange={(e) =>
                setEditForm({ ...editForm, quantity: e.target.value })
              }
              className="w-full p-2 bg-slate-800 rounded"
            />

            <button
              onClick={handleUpdateBook}
              className="bg-green-500 w-full py-2 rounded"
            >
              Update
            </button>

            <button
              onClick={() => setEditBook(null)}
              className="bg-red-500 w-full py-2 rounded"
            >
              Cancel
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default ViewBooks;