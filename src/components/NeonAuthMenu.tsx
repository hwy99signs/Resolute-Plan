import React, { FormEvent, useEffect, useState } from "react";
import { ChevronDown, LogIn, LogOut, ShieldCheck, UserRound, X } from "lucide-react";
import { NeonAuthClient, NeonAuthUser } from "../lib/neon-auth";
import { ProfileService } from "../services/profile.service";

type Mode = "signin" | "signup" | "verify";

export default function NeonAuthMenu() {
  const [user, setUser] = useState<NeonAuthUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    NeonAuthClient.getSession()
      .then(async (snapshot) => { if (snapshot.user) await ProfileService.ensureProfile(snapshot.user); if (mounted) setUser(snapshot.user); })
      .catch((err) => { if (mounted) setError(err.message); });
    return () => { mounted = false; };
  }, []);

  const openAuth = (nextMode: Mode) => {
    setMode(nextMode);
    setMenuOpen(false);
    setModalOpen(true);
    setMessage("");
    setError("");
  };

  const refreshUser = async () => {
    const snapshot = await NeonAuthClient.getSession();
    if (snapshot.user) await ProfileService.ensureProfile(snapshot.user);
    setUser(snapshot.user);
    return snapshot.user;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "signup") {
        await NeonAuthClient.signUp(name.trim(), email.trim(), password);
        setMode("verify");
        setMessage("A verification code has been sent to your email. Enter it below to activate your account.");
      } else if (mode === "verify") {
        await NeonAuthClient.verifyEmail(email.trim(), otp.trim());
        await NeonAuthClient.signIn(email.trim(), password);
        await refreshUser();
        setModalOpen(false);
        setPassword("");
        setOtp("");
      } else {
        await NeonAuthClient.signIn(email.trim(), password);
        const signedIn = await refreshUser();
        if (!signedIn) throw new Error("Sign-in completed, but no active session was returned. Please try again.");
        setModalOpen(false);
        setPassword("");
      }
    } catch (err: any) {
      setError(err?.message || "Unable to complete authentication.");
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    setError("");
    try {
      await NeonAuthClient.signOut();
      setUser(null);
      setMenuOpen(false);
    } catch (err: any) {
      setError(err?.message || "Unable to sign out.");
    } finally {
      setBusy(false);
    }
  };

  const initials = user?.name
    ? user.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()
    : user?.email?.slice(0, 2).toUpperCase() || "RP";

  return (
    <>
      <button className="profile" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}>
        <div className="avatar">{initials}</div>
        <div><b>{user?.name || user?.email || "Sign in"}</b><small>{user ? "Personal account" : "Connect your account"}</small></div>
        <ChevronDown size={17}/>
      </button>
      {menuOpen && (
        <div className="profile-menu">
          {user ? (
            <button onClick={signOut} disabled={busy}><LogOut size={14}/> Sign out</button>
          ) : (
            <>
              <button onClick={() => openAuth("signin")}><LogIn size={14}/> Sign in</button>
              <button onClick={() => openAuth("signup")}><UserRound size={14}/> Create account</button>
            </>
          )}
        </div>
      )}
      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}>
          <form className="modal" onSubmit={submit}>
            <div className="modal-head">
              <div>
                <div className="eyebrow">SECURE ACCOUNT ACCESS</div>
                <h2>{mode === "signup" ? "Create your account" : mode === "verify" ? "Verify your email" : "Welcome back"}</h2>
              </div>
              <button type="button" className="dots" aria-label="Close" onClick={() => setModalOpen(false)}><X size={18}/></button>
            </div>
            {mode === "signup" && <>
              <label htmlFor="neon-name">Full name</label>
              <input id="neon-name" className="modal-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required/>
            </>}
            <label htmlFor="neon-email">Email address</label>
            <input id="neon-email" className="modal-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required disabled={mode === "verify"}/>
            {mode !== "verify" && <>
              <label htmlFor="neon-password">Password</label>
              <input id="neon-password" className="modal-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required/>
            </>}
            {mode === "verify" && <>
              <label htmlFor="neon-otp">Email verification code</label>
              <input id="neon-otp" className="modal-input" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(e) => setOtp(e.target.value)} required/>
              <label htmlFor="neon-password">Password</label>
              <input id="neon-password" className="modal-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required/>
            </>}
            {message && <p className="neon-auth-message">{message}</p>}
            {error && <p className="neon-auth-error" role="alert">{error}</p>}
            <div className="modal-actions">
              <button type="button" className="outline-btn" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="primary-btn" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "verify" ? "Verify & sign in" : "Sign in"}</button>
            </div>
            {mode !== "verify" && <p className="neon-auth-switch">
              {mode === "signin" ? "New to Resolute Plan?" : "Already have an account?"}{" "}
              <button type="button" onClick={() => openAuth(mode === "signin" ? "signup" : "signin")}>{mode === "signin" ? "Create an account" : "Sign in"}</button>
            </p>}
            <div className="neon-auth-foot"><ShieldCheck size={14}/> Authentication secured by Neon.</div>
          </form>
        </div>
      )}
      <style>{`
        .neon-auth-message{color:#d8c16a;font-size:11px;line-height:1.5;margin:14px 0 0}
        .neon-auth-error{color:#ff9b9b;font-size:11px;line-height:1.5;margin:14px 0 0}
        .neon-auth-switch{font-size:11px;color:#9aa99f;margin:16px 0 0;text-align:center}
        .neon-auth-switch button{border:0;background:none;color:#e3c45d;font:700 11px 'DM Sans';cursor:pointer}
        .neon-auth-foot{display:flex;align-items:center;justify-content:center;gap:6px;color:#819187;font-size:10px;margin-top:17px}
        .profile-menu button{display:flex;align-items:center;gap:8px}
        .profile-menu button:disabled{opacity:.6}
      `}</style>
    </>
  );
}
