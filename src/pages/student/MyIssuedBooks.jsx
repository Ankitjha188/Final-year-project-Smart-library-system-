import { useEffect, useState } from "react";
import { auth, db } from "../../firebase";

import {
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
} from "firebase/firestore";

function MyIssuedBooks() {
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe = null;

    const loadBooks = async () => {
      try {
        const user = auth.currentUser;

        console.log("Current User:", user);

        if (!user) {
          setLoading(false);
          return;
        }

        // Find logged-in student
        const studentQuery = query(
          collection(db, "students"),
          where("email", "==", user.email)
        );

        const studentSnap = await getDocs(studentQuery);

        console.log("Student Query Result:", studentSnap.size);

        if (studentSnap.empty) {
          console.log("No student found");
          setLoading(false);
          return;
        }

        const studentData = studentSnap.docs[0].data();
        const studentId = studentData.studentId;

        console.log("Student ID:", studentId);

        // Get books for this student
        const issuedQuery = query(
          collection(db, "issuedBooks"),
          where("studentId", "==", studentId)
        );

        unsubscribe = onSnapshot(issuedQuery, (snapshot) => {
          const allBooks = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          console.log("All Books From Firestore:", allBooks);

          const activeBooks = allBooks.filter(
            (book) => book.status === "issued"
          );

          console.log("Filtered Active Books:", activeBooks);

          setIssuedBooks(activeBooks);
          setLoading(false);
        });
      } catch (error) {
        console.error("Error:", error);
        setLoading(false);
      }
    };

    loadBooks();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div className="text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="text-white">
      <h1 className="text-3xl font-bold text-cyan-400 mb-6">
        My Issued Books
      </h1>

      {issuedBooks.length === 0 ? (
        <div className="bg-slate-800 p-5 rounded-xl">
          No books currently issued.
        </div>
      ) : (
        <div className="grid gap-4">
          {issuedBooks.map((book) => (
            <div
              key={book.id}
              className="bg-slate-800 p-5 rounded-xl"
            >
              <h2 className="text-xl font-bold text-cyan-300">
                {book.title}
              </h2>

              <p>Author: {book.author}</p>
              <p>ISBN: {book.isbn}</p>
              <p>Status: {book.status}</p>
              <p>Student ID: {book.studentId}</p>

              <p>
                Issue Date:{" "}
                {book.issueDate?.toDate
                  ? book.issueDate.toDate().toLocaleDateString()
                  : "N/A"}
              </p>

              {book.returnDate && (
                <p>
                  Return Date:{" "}
                  {book.returnDate?.toDate
                    ? book.returnDate.toDate().toLocaleDateString()
                    : "N/A"}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyIssuedBooks;