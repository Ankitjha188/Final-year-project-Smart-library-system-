import { useState } from "react";
import { auth } from "../../firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";

function StudentLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      alert("Login Successful");

      navigate("/student");
    } catch (error) {
      console.error(error);
      alert("Invalid Email or Password");
    }
  };

  return (
    <div className="max-w-md mx-auto bg-slate-900 p-8 rounded-2xl">

      <h1 className="text-3xl text-cyan-400 mb-6">
        Student Login
      </h1>

      <form
        onSubmit={handleLogin}
        className="space-y-4"
      >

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
          Login
        </button>

      </form>

      <p className="mt-4 text-center">
        Don't have an account?{" "}
        <Link
          to="/student/register"
          className="text-cyan-400"
        >
          Register
        </Link>
      </p>

    </div>
  );
}

export default StudentLogin;