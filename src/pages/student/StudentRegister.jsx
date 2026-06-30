import { useState } from "react";
import { auth, db } from "../../firebase";

import { createUserWithEmailAndPassword } from "firebase/auth";
import { collection, addDoc } from "firebase/firestore";
import { useNavigate, Link } from "react-router-dom";

function StudentRegister() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      
      await addDoc(collection(db, "students"), {
        uid: userCredential.user.uid,
        name,
        studentId,
        email,
        role: "student",
        createdAt: new Date(),
      });

      alert("Registration Successful");

      navigate("/student/login");
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-slate-900 p-8 rounded-2xl">

      <h1 className="text-3xl text-cyan-400 mb-6">
        Student Register
      </h1>

      <form
        onSubmit={handleRegister}
        className="space-y-4"
      >

        <input
          type="text"
          placeholder="Student Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-3 bg-slate-800 rounded"
          required
        />

        <input
          type="text"
          placeholder="Student ID"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          className="w-full p-3 bg-slate-800 rounded"
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 bg-slate-800 rounded"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 bg-slate-800 rounded"
          required
        />

        <button
          type="submit"
          className="w-full bg-cyan-500 text-black py-3 rounded font-bold"
        >
          Register
        </button>

      </form>

      <p className="mt-4 text-center">
        Already have an account?{" "}
        <Link
          to="/student/login"
          className="text-cyan-400"
        >
          Login
        </Link>
      </p>

    </div>
  );
}

export default StudentRegister;