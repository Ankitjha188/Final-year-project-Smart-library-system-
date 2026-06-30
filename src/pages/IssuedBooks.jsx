import { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  getDoc,
} from "firebase/firestore";

function IssuedBooks() {
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [searchId, setSearchId] = useState("");

  const issuedRef = collection(db, "issuedBooks");

  // FETCH ISSUED BOOKS
  useEffect(() => {
    const unsubscribe = onSnapshot(issuedRef, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setIssuedBooks(data);
    });

    return () => unsubscribe();
  }, []);

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "-";

    // Firestore timestamp support
    const d = date.toDate ? date.toDate() : new Date(date);

    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // RETURN BOOK
  const returnBook = async (issue) => {
    try {
      const issueRef = doc(db, "issuedBooks", issue.id);

      await updateDoc(issueRef, {
        status: "returned",
        returnDate: new Date(),
      });

      const bookRef = doc(db, "books", issue.bookId);
      const bookSnap = await getDoc(bookRef);

      if (bookSnap.exists()) {
        const currentQty = bookSnap.data().quantity || 0;

        await updateDoc(bookRef, {
          quantity: Number(currentQty) + 1,
        });
      }

      alert("Book returned successfully!");
    } catch (error) {
      console.error("Return error:", error);
    }
  };

  return (
    <div>
      <h1 className="text-4xl font-bold text-cyan-400 mb-8">
        Issued Books
      </h1>

      {/* SEARCH */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by Student ID..."
          value={searchId}
          onChange={(e) => setSearchId(e.target.value)}
          className="w-full max-w-md bg-slate-800 border border-cyan-500/20 p-3 rounded-xl text-white"
        />
      </div>

      {/* TABLE */}
      <div className="bg-slate-900/70 p-6 rounded-2xl overflow-x-auto">

        <table className="w-full text-left min-w-[900px]">

          <thead>
            <tr className="text-cyan-300 border-b border-gray-600">
              <th className="p-3">Book</th>
              <th className="p-3">Student</th>
              <th className="p-3">Student ID</th>
              <th className="p-3">Issue Date</th>
              <th className="p-3">Return Date</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {issuedBooks
              .filter((issue) =>
                issue.studentId
                  ?.toLowerCase()
                  .includes(searchId.toLowerCase())
              )
              .map((issue) => (
                <tr key={issue.id} className="border-b border-gray-700">

                  <td className="p-3">{issue.title}</td>
                  <td className="p-3">{issue.studentName}</td>
                  <td className="p-3">{issue.studentId}</td>

                  {/* ISSUE DATE */}
                  <td className="p-3 text-gray-300">
                    {formatDate(issue.issueDate)}
                  </td>

                  {/* RETURN DATE */}
                  <td className="p-3 text-gray-300">
                    {formatDate(issue.returnDate)}
                  </td>

                  <td className="p-3">
                    <span
                      className={
                        issue.status === "returned"
                          ? "text-green-400"
                          : "text-yellow-400"
                      }
                    >
                      {issue.status}
                    </span>
                  </td>

                  <td className="p-3">
                    {issue.status === "issued" ? (
                      <button
                        onClick={() => returnBook(issue)}
                        className="bg-green-500 px-3 py-1 rounded"
                      >
                        Return
                      </button>
                    ) : (
                      <span className="text-gray-400">Completed</span>
                    )}
                  </td>

                </tr>
              ))}
          </tbody>

        </table>

      </div>
    </div>
  );
}

export default IssuedBooks;