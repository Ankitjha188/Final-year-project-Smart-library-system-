import { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, onSnapshot } from "firebase/firestore";

function Dashboard() {
  const [books, setBooks] = useState([]);
  const [issuedBooks, setIssuedBooks] = useState([]);

  const booksRef = collection(db, "books");
  const issuedRef = collection(db, "issuedBooks");

  // REAL-TIME BOOKS
  useEffect(() => {
    const unsub = onSnapshot(booksRef, (snapshot) => {
      setBooks(snapshot.docs.map((doc) => doc.data()));
    });

    return () => unsub();
  }, []);

  // REAL-TIME ISSUED BOOKS
  useEffect(() => {
    const unsub = onSnapshot(issuedRef, (snapshot) => {
      setIssuedBooks(snapshot.docs.map((doc) => doc.data()));
    });

    return () => unsub();
  }, []);

  // CALCULATIONS
  const totalBooks = books.length;

  const totalIssued = issuedBooks.length;

  const returnedBooks = issuedBooks.filter(
    (b) => b.status === "returned"
  ).length;

  const activeIssued = issuedBooks.filter(
    (b) => b.status === "issued"
  ).length;

  return (
    <div>
      <h1 className="text-4xl font-bold text-cyan-400 mb-10">
        Dashboard Overview
      </h1>

      {/* CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        {/* TOTAL BOOKS */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-cyan-500/20">
          <h2 className="text-gray-400">Total Books</h2>
          <p className="text-3xl text-cyan-400 font-bold mt-2">
            {totalBooks}
          </p>
        </div>

        {/* TOTAL ISSUED */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-cyan-500/20">
          <h2 className="text-gray-400">Total Issued</h2>
          <p className="text-3xl text-yellow-400 font-bold mt-2">
            {totalIssued}
          </p>
        </div>

        {/* ACTIVE ISSUED */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-cyan-500/20">
          <h2 className="text-gray-400">Currently Issued</h2>
          <p className="text-3xl text-red-400 font-bold mt-2">
            {activeIssued}
          </p>
        </div>

        {/* RETURNED */}
        <div className="bg-slate-900 p-6 rounded-2xl border border-cyan-500/20">
          <h2 className="text-gray-400">Returned Books</h2>
          <p className="text-3xl text-green-400 font-bold mt-2">
            {returnedBooks}
          </p>
        </div>

      </div>

      {/* INFO SECTION */}
      <div className="mt-10 bg-slate-900 p-6 rounded-2xl border border-cyan-500/20">
        <h2 className="text-xl text-cyan-300 mb-2">
          System Status
        </h2>

        <p className="text-gray-400">
          Library system is running with real-time Firestore sync.
          All book and issue data updates automatically.
        </p>
      </div>
    </div>
  );
}

export default Dashboard;