import { useState } from "react";
import type { FormEvent } from "react";
export default function ProducerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPassword("");
    setMessage(
      "Authentication is not connected yet. No credentials were transmitted.",
    );
  }
  return (
    <main className="login">
      <section className="hero">
        <small>PRODUCER PORTAL</small>
        <h1>
          Better information.
          <br />
          Better decisions.
        </h1>
        <p>Explore agricultural market intelligence for Telangana.</p>
      </section>
      <article>
        <h2>Welcome back</h2>
        <p className="muted">Producer sign-in · UI prototype</p>
        <form onSubmit={submit}>
          <label>
            Email address
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type={show ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={show}
              onChange={(e) => setShow(e.target.checked)}
            />{" "}
            Show password
          </label>
          <button type="submit">Sign in</button>
          <p role="status">{message}</p>
        </form>
        <small>Use dummy credentials for this prototype.</small>
      </article>
    </main>
  );
}
