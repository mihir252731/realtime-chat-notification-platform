import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/auth";
import { useAuth } from "../context/AuthContext";

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("demo1");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.22),_transparent_35%),linear-gradient(135deg,_#020617,_#111827_60%,_#0f172a)] px-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-slate-800 bg-slate-950/90 shadow-panel lg:grid-cols-[1.1fr_0.9fr]">
        <div className="hidden bg-[linear-gradient(180deg,_rgba(14,165,233,0.18),_rgba(15,23,42,0.2)),linear-gradient(135deg,_#082f49,_#0f172a)] p-10 lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-sky-200/70">
              Real-Time Systems Showcase
            </p>
            <h1 className="mt-6 max-w-md text-5xl font-semibold leading-tight text-white">
              A Slack-style platform with sockets, Redis, Kafka, and JWT auth.
            </h1>
          </div>
          <div className="rounded-3xl border border-sky-200/10 bg-slate-950/30 p-6 text-sm text-slate-200">
            Demo accounts:
            <div className="mt-3 space-y-2 text-slate-300">
              <p>`demo1 / password123`</p>
              <p>`demo2 / password123`</p>
              <p>`admin / password123`</p>
            </div>
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <div className="mb-8 flex gap-2 rounded-2xl bg-slate-900 p-1">
            <button
              className={`flex-1 rounded-2xl px-4 py-3 text-sm font-medium ${
                mode === "login" ? "bg-sky-500 text-white" : "text-slate-300"
              }`}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              className={`flex-1 rounded-2xl px-4 py-3 text-sm font-medium ${
                mode === "register" ? "bg-sky-500 text-white" : "text-slate-300"
              }`}
              onClick={() => setMode("register")}
            >
              Register
            </button>
          </div>

          <h2 className="text-3xl font-semibold text-white">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-3 text-slate-400">
            Log in to the seeded workspace or register another test user.
          </p>

          <form
            className="mt-8 space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              setError(null);
              try {
                const payload =
                  mode === "login"
                    ? await authApi.login(username, password)
                    : await authApi.register(username, password, displayName || username);
                login(payload);
                navigate("/chat");
              } catch (requestError: any) {
                setError(
                  requestError.response?.data?.message || "Unable to authenticate user."
                );
              }
            }}
          >
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Username</span>
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-sky-500"
              />
            </label>

            {mode === "register" ? (
              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Display name</span>
                <input
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-sky-500"
                />
              </label>
            ) : null}

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-sky-500"
              />
            </label>

            {error ? (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              className="w-full rounded-2xl bg-sky-500 px-4 py-3 font-semibold text-white transition hover:bg-sky-400"
            >
              {mode === "login" ? "Login" : "Register"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
