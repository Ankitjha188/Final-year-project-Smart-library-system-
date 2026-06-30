import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import { FaBook, FaChartBar, FaPlusCircle, FaExchangeAlt } from "react-icons/fa";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Dashboard from "./pages/Dashboard";
import AddBook from "./pages/AddBook";
import ViewBooks from "./pages/ViewBooks";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./pages/ProtectedRoute";
import IssuedBooks from "./pages/IssuedBooks";

import StudentDashboard from "./pages/student/StudentDashboard";
import StudentBooks from "./pages/student/StudentBooks";
import MyIssuedBooks from "./pages/student/MyIssuedBooks";
import StudentLogin from "./pages/student/StudentLogin";
import StudentRegister from "./pages/student/StudentRegister";
import StudentBookSearch from "./pages/student/StudentBookSearch";
import AILibrarian from "./pages/student/AILibrarian";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "./firebase";

/* 
   ADMIN LAYOUT
 */
function AppLayout() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const navLink =
    "flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800/40 border border-white/10 hover:bg-cyan-500/10 transition";

  return (
    <div className="min-h-screen bg-slate-950 text-white flex">
      <aside className="w-72 bg-slate-900/60 border-r border-white/10 p-6">
        <h1 className="text-3xl font-bold text-cyan-400 mb-10">
          LIBRARY CORE
        </h1>

        <nav>
          <ul className="space-y-4">
            <li>
              <Link to="/" className={navLink}>
                <FaChartBar /> Dashboard
              </Link>
            </li>

            <li>
              <Link to="/add-book" className={navLink}>
                <FaPlusCircle /> Add Book
              </Link>
            </li>

            <li>
              <Link to="/view-books" className={navLink}>
                <FaBook /> View Books
              </Link>
            </li>

            <li>
              <Link to="/issued-books" className={navLink}>
                <FaExchangeAlt /> Issued Books
              </Link>
            </li>
          </ul>
        </nav>
      </aside>

      <main className="flex-1">
        <div className="h-20 flex items-center justify-between px-8 border-b border-white/10">
          <h2 className="text-cyan-300 font-semibold">
            Library Command Center
          </h2>

          <button
            onClick={handleLogout}
            className="bg-red-500 px-4 py-2 rounded-xl"
          >
            Logout
          </button>
        </div>

        <div className="p-8">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/add-book"
              element={
                <ProtectedRoute>
                  <AddBook />
                </ProtectedRoute>
              }
            />

            <Route
              path="/view-books"
              element={
                <ProtectedRoute>
                  <ViewBooks />
                </ProtectedRoute>
              }
            />

            <Route
              path="/issued-books"
              element={
                <ProtectedRoute>
                  <IssuedBooks />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </main>
    </div>
  );
}

/* 
   STUDENT LAYOUT
 */
function StudentLayout() {
  const navigate = useNavigate();
  const [studentName, setStudentName] = useState("Student");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) return;

      try {
        const q = query(
          collection(db, "students"),
          where("uid", "==", user.uid)
        );

        const snap = await getDocs(q);

        if (!snap.empty) {
          setStudentName(snap.docs[0].data().name || "Student");
        }
      } catch (error) {
        console.error(error);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/student/login");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="h-20 flex items-center justify-between px-8 border-b border-white/10">
        <h1 className="text-2xl text-cyan-400 font-bold">
          Student Portal
        </h1>

        <div className="flex items-center gap-4">
          <div className="bg-slate-800 px-4 py-2 rounded-xl">
            👨‍🎓 {studentName}
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-500 px-4 py-2 rounded-xl"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="p-8">
        <Routes>
          <Route path="/" element={<StudentDashboard />} />
          <Route path="/books" element={<StudentBooks />} />
          <Route path="/issued" element={<MyIssuedBooks />} />
          <Route path="/login" element={<StudentLogin />} />
          <Route path="/register" element={<StudentRegister />} />
          <Route path="/search" element={<StudentBookSearch />} />
          <Route path="/ai-librarian" element={<AILibrarian />} />
        </Routes>
      </div>
    </div>
  );
}

/* 
   ROOT APP
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/student/*" element={<StudentLayout />} />
        <Route path="/*" element={<AppLayout />} />
      </Routes>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="dark"
      />
    </BrowserRouter>
  );
}