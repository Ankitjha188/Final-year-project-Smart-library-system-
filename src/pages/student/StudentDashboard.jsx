import { useEffect, useState } from "react";
import { auth, db } from "../../firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { Link } from "react-router-dom";

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function StudentDashboard() {
  const [stats, setStats] = useState({
    issued: 0,
    borrowed: 0,
    returned: 0,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;

        const studentQuery = query(
          collection(db, "students"),
          where("email", "==", user.email)
        );

        const studentSnap = await getDocs(studentQuery);
        if (studentSnap.empty) return;

        const studentId = studentSnap.docs[0].data().studentId;

        const booksQuery = query(
          collection(db, "issuedBooks"),
          where("studentId", "==", studentId)
        );

        const booksSnap = await getDocs(booksQuery);
        const books = booksSnap.docs.map((doc) => doc.data());

        setStats({
          borrowed: books.length,
          issued: books.filter((b) => b.status === "issued").length,
          returned: books.filter((b) => b.status === "returned").length,
        });
      } catch (error) {
        console.error(error);
      }
    };

    loadStats();
  }, []);

  const pieData = [
    { name: "Issued", value: stats.issued },
    { name: "Returned", value: stats.returned },
    { name: "Borrowed", value: stats.borrowed },
  ];

  const COLORS = ["#facc15", "#22c55e", "#06b6d4"];

  const barData = [
    { name: "Issued", count: stats.issued },
    { name: "Returned", count: stats.returned },
    { name: "Borrowed", count: stats.borrowed },
  ];

  return (
    <div className="text-white space-y-8">
      <h1 className="text-3xl font-bold text-cyan-400">
        📊 Student Dashboard
      </h1>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-slate-900/60 border border-white/10 p-6 rounded-2xl">
          <p className="text-gray-400">Currently Issued</p>
          <h2 className="text-4xl font-bold text-yellow-400 mt-2">
            {stats.issued}
          </h2>
        </div>

        <div className="bg-slate-900/60 border border-white/10 p-6 rounded-2xl">
          <p className="text-gray-400">Total Borrowed</p>
          <h2 className="text-4xl font-bold text-cyan-400 mt-2">
            {stats.borrowed}
          </h2>
        </div>

        <div className="bg-slate-900/60 border border-white/10 p-6 rounded-2xl">
          <p className="text-gray-400">Returned Books</p>
          <h2 className="text-4xl font-bold text-green-400 mt-2">
            {stats.returned}
          </h2>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <Link
          to="/student/books"
          className="bg-slate-900/60 border border-white/10 p-5 rounded-xl hover:bg-slate-800 transition"
        >
           View Available Books
        </Link>

        <Link
          to="/student/issued"
          className="bg-slate-900/60 border border-white/10 p-5 rounded-xl hover:bg-slate-800 transition"
        >
          My Issued Books
        </Link>

        <Link
          to="/student/search"
          className="bg-slate-900/60 border border-cyan-500/30 p-5 rounded-xl hover:bg-cyan-500/10 transition"
        >
           Search Books Online
        </Link>

        <Link
          to="/student/ai-librarian"
          className="bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/40 p-5 rounded-xl hover:from-cyan-500/30 hover:to-purple-500/30 transition shadow-lg shadow-purple-500/10"
        >
           Smart AI Librarian
          <p className="text-xs text-gray-400 mt-1">
            AI-powered book recommendations & summaries
          </p>
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-slate-900/60 border border-white/10 p-6 rounded-2xl">
          <h2 className="text-cyan-300 mb-4">Book Distribution</h2>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={pieData} dataKey="value" outerRadius={100} label>
                {pieData.map((_, index) => (
                  <Cell key={index} fill={COLORS[index]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-900/60 border border-white/10 p-6 rounded-2xl">
          <h2 className="text-cyan-300 mb-4">Performance Overview</h2>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#06b6d4" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;