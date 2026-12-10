import { useEffect, useState } from "react";
import "./App.css";
import { api, tokenStore } from "./api";
import Home from "./Home";
import Landing from "./Landing";

const BODYBUILDER_QUOTES = [
  {
    quote:
      '"The mind is the limit. As long as the mind can envision that you can do something, you can do it—as long as you believe 100 percent."',
    name: "Arnold Schwarzenegger",
    role: "7× Mr. Olympia",
    initials: "AS",
    avatarClass: "avatar--a",
  },
  {
    quote:
      '"Show up on the days you feel tired, stay disciplined when nobody is watching, and let consistency build what motivation never could."',
    name: "Chris Bumstead (CBum)",
    role: "6× Classic Physique Olympia",
    initials: "CB",
    avatarClass: "avatar--b",
  },
  {
    quote:
      '"Everybody wants to be a bodybuilder, but nobody wants to lift heavy weights. Stay hungry, keep pushing, and earn every rep."',
    name: "Ronnie Coleman",
    role: "8× Mr. Olympia",
    initials: "RC",
    avatarClass: "avatar--c",
  },
  {
    quote:
      '"The mentality of a bodybuilder isnt normal. Something has to be triggered inside you. You always want to push yourself beyond the limits."',
    name: "Jay Cutler",
    role: "4× Mr. Olympia",
    initials: "JC",
    avatarClass: "avatar--d",
  },
  {
    quote:
      '"The only competition is who you were yesterday."',
    name: "David Laid",
    role: "Best Physique Influencer",
    initials: "DL",
    avatarClass: "avatar--e",
  },
];

const PROVIDERS = ["Google", "Apple", "GitHub"];

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");
  const [user, setUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  // Set when the user opens the emailed link:  http://localhost:5173/?reset=TOKEN
  const [resetToken, setResetToken] = useState(
    () => new URLSearchParams(window.location.search).get("reset") || ""
  );
  const [showLanding, setShowLanding] = useState(
    () => !tokenStore.get() && !new URLSearchParams(window.location.search).get("reset")
  );

  const leaveResetMode = () => {
    window.history.replaceState({}, "", window.location.pathname);
    setResetToken("");
    setPassword("");
    setIsLogin(true);
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setStatusMessage("Enter your email address above first.");
      return;
    }
    setStatusMessage("Sending reset link...");
    try {
      const data = await api.forgotPassword(email.trim());
      setStatusMessage(data.message);
    } catch (err) {
      setStatusMessage(err.message);
    }
  };

  // Restore the session on page load (only if a token is saved)
  useEffect(() => {
    if (!tokenStore.get()) return;
    api
      .me()
      .then(setUser)
      .catch(() => tokenStore.clear());
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("is-entering")) return;

    let started = false;
    const EXPO = "cubic-bezier(.16,1,.3,1)";
    const QUINT = "cubic-bezier(.22,1,.36,1)";
    const DRAW = "cubic-bezier(.65,0,.35,1)";
    const SOFT = "cubic-bezier(.33,1,.68,1)";

    const start = () => {
      if (started) return;
      started = true;
      window.clearTimeout(window.__entranceFailsafe);
      try {
        run();
      } catch {
        root.classList.remove("is-entering");
      }
    };

    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))]).then(() =>
      requestAnimationFrame(start)
    );

    function run() {
      const $ = (s, c = document) => c.querySelector(s);
      const $$ = (s, c = document) => [...c.querySelectorAll(s)];
      const W = window.innerWidth;
      const H = window.innerHeight;

      const probe = document.createElement("div");
      probe.style.cssText = "position:absolute;visibility:hidden;width:calc(100 * var(--u))";
      document.body.appendChild(probe);
      const u = probe.getBoundingClientRect().width / 100 || 1;
      probe.remove();
      const k = window.matchMedia("(max-width:739.98px)").matches ? 0.75 : 1;
      const d = (px) => +(px * u * k).toFixed(2);

      const anims = [];
      const restores = [];
      const inView = (el) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.height > 0 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W;
      };
      const play = (el, frames, delay, duration, easing, pseudoElement) => {
        const opts = { delay, duration, easing, fill: "both" };
        if (pseudoElement) opts.pseudoElement = pseudoElement;
        anims.push(el.animate(frames, opts));
      };

      const splitLines = (el) => {
        const original = el.innerHTML;
        const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
        const words = el.textContent.trim().split(/\s+/);
        el.innerHTML = words.map((w) => `<span class="e-w">${esc(w)}</span>`).join(" ");
        const lines = [];
        let top = null;
        $$(".e-w", el).forEach((s) => {
          if (s.offsetTop !== top) {
            top = s.offsetTop;
            lines.push([]);
          }
          lines[lines.length - 1].push(s.textContent);
        });
        el.innerHTML = lines
          .map((l) => `<span class="e-line"><span class="e-in">${l.map(esc).join(" ")}</span></span>`)
          .join("");
        restores.push(() => {
          el.innerHTML = original;
        });
        return $$(".e-in", el);
      };

      const RISE = (el, t, dur = 950, stagger = 90) => {
        if (!el || !inView(el)) return;
        splitLines(el).forEach((line, i) =>
          play(line, [{ transform: "translateY(125%)" }, { transform: "none" }], t + i * stagger, dur, EXPO)
        );
      };

      const SETTLE = (el, t, y = 10, dur = 640, scale) => {
        if (!el || !inView(el)) return;
        const from = `translate3d(0,${d(y)}px,0)` + (scale ? ` scale(${scale})` : "");
        play(el, [{ opacity: 0, transform: from }, { opacity: 1, transform: "none" }], t, dur, QUINT);
      };

      const LIFT = (el, t) => {
        if (!el || !inView(el)) return;
        play(
          el,
          [
            { opacity: 0, transform: `translate3d(0,${d(28)}px,0) scale(.985)` },
            { opacity: 1, transform: "none" },
          ],
          t,
          1050,
          EXPO
        );
      };

      const DRAWN = (el, pseudo, t, origin) => {
        if (!el || !inView(el)) return;
        const base = getComputedStyle(el, pseudo).transform;
        const b = base && base !== "none" ? `${base} ` : "";
        play(
          el,
          [
            { opacity: 1, transformOrigin: origin, transform: `${b}scaleX(0)` },
            { opacity: 1, transformOrigin: origin, transform: `${b}scaleX(1)` },
          ],
          t,
          760,
          DRAW,
          pseudo
        );
      };

      const PRESENCE = (el, t, dur = 520) => {
        if (!el || !inView(el)) return;
        play(el, [{ opacity: 0 }, { opacity: 1 }], t, dur, SOFT);
      };

      SETTLE($(".logo__mark"), 0, 0, 760, 0.86);
      if (inView($(".logo__word"))) {
        play(
          $(".logo__word"),
          [
            {
              opacity: 1,
              clipPath: "inset(-30% 100% -30% 0)",
              transform: `translate3d(${-d(8)}px,0,0)`,
            },
            { opacity: 1, clipPath: "inset(-30% -6% -30% 0)", transform: "none" },
          ],
          90,
          860,
          EXPO
        );
      }

      RISE($(".hero__title"), 160);
      RISE($(".panel__title"), 320, 860);
      SETTLE($(".panel__sub"), 430, 8, 600);
      SETTLE($(".passkey-slot"), 500, 10, 680, 0.985);

      const orTop = $(".or--top");
      DRAWN(orTop, "::before", 560, "right center");
      DRAWN(orTop, "::after", 560, "left center");
      PRESENCE($(".or--top span"), 600, 480);

      SETTLE($(".hero__copy"), 470, 12, 720);

      $$(".form .field, .form .row").forEach((el, i) => SETTLE(el, 620 + i * 70, 10, 620));
      SETTLE($(".cta-slot"), 840, 10, 680, 0.985);

      $$(".card")
        .filter(inView)
        .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)
        .forEach((c, i) => LIFT(c, 620 + i * 90));

      const or = $(".or:not(.or--top)");
      DRAWN(or, "::before", 900, "right center");
      DRAWN(or, "::after", 900, "left center");
      PRESENCE($(".or:not(.or--top) span"), 940, 480);
      $$(".provider").forEach((el, i) => SETTLE(el, 960 + i * 60, 8, 560));

      const rule = $(".trust__rule");
      DRAWN(rule, "::before", 1000, "right center");
      DRAWN(rule, "::after", 1000, "left center");
      PRESENCE($(".trust__label"), 1060);
      PRESENCE($(".switch"), 1080);
      $$(".marks__row").forEach((el, i) => PRESENCE(el, 1140 + i * 80, 600));
      $$(".auth__foot a").forEach((el, i) => PRESENCE(el, 1160 + i * 40, 480));
      PRESENCE($(".legal"), 1280, 520);

      root.classList.remove("is-entering");

      Promise.all(anims.map((a) => a.finished)).then(
        () => {
          anims.forEach((a) => a.cancel());
          restores.forEach((f) => f());
        },
        () => restores.forEach((f) => f())
      );
    }
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    // Choosing a new password after opening the emailed link
    if (resetToken) {
      if (password.length < 8) {
        setStatusMessage("Password must be at least 8 characters.");
        return;
      }
      setSubmitting(true);
      try {
        const data = await api.resetPassword(resetToken, password);
        leaveResetMode();
        setStatusMessage(data.message);
      } catch (err) {
        setStatusMessage(err.message);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!email.trim() || !password) {
      setStatusMessage("Please enter your email and password.");
      return;
    }
    if (!isLogin) {
      if (fullName.trim().length < 2) {
        setStatusMessage("Please enter your full name.");
        return;
      }
      if (password.length < 8) {
        setStatusMessage("Password must be at least 8 characters.");
        return;
      }
    }

    setSubmitting(true);
    setStatusMessage("");
    try {
      if (!isLogin) {
        await api.register(fullName.trim(), email.trim(), password);
      }
      // After signing up we log in straight away (register returns no token)
      const loggedIn = await api.login(email.trim(), password, isLogin ? rememberMe : true);
      setUser(loggedIn);
      setPassword("");
    } catch (err) {
      setStatusMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = () => {
    api.logout();
    setUser(null);
    setShowLanding(false);
    setPassword("");
    setStatusMessage("");
    setIsLogin(true);
  };

  // Signed in: show profile setup / dashboard instead of the login screen
  if (user) {
    return <Home user={user} onLogout={handleSignOut} />;
  }

  if (showLanding && !resetToken) {
    return <Landing onGetInTouch={() => {
      setIsLogin(true);
      setStatusMessage("");
      setShowLanding(false);
      document.title = "Sign in · FitGenAI";
      window.scrollTo(0, 0);
    }} />;
  }

  return (
    <div className="shell">
      {/* ============================ BRAND PANEL ============================ */}
      <aside className="brand" aria-label="About FitGenAI">
        <div className="brand__inset brand__top">
          <a className="logo" href="#home" aria-label="FitGenAI home" onClick={(event) => { event.preventDefault(); setShowLanding(true); }}>
            <span className="logo__mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="#030712" strokeWidth="2.2" strokeLinecap="round">
                <path d="M6 7v10M18 7v10M3.5 9.5v5M20.5 9.5v5M6 12h12" />
              </svg>
            </span>
            <span className="logo__word">fitgenai.</span>
          </a>
        </div>

        <div className="brand__mid">
          <div className="brand__inset hero">
            <h2 className="hero__title">Train calmly. Grow without limit.</h2>
            <p className="hero__copy">
              Sign in with discipline, not guesswork. Made to keep every split in flow while your
              numbers keep climbing.
            </p>
          </div>

          <div className="reel" aria-label="Advice from bodybuilding legends">
            <div className="reel__track">
              {[0, 1, 2].map((copyIdx) =>
                BODYBUILDER_QUOTES.map((item) => (
                  <figure
                    key={`${copyIdx}-${item.name}`}
                    className="card"
                    aria-hidden={copyIdx > 0 ? "true" : undefined}
                  >
                    <blockquote className="card__quote">{item.quote}</blockquote>
                    <figcaption className="card__who">
                      <span className="card__id">
                        <span className="card__name">{item.name}</span>
                        <span className="card__role">{item.role}</span>
                      </span>
                      <span className={`avatar ${item.avatarClass}`} aria-hidden="true">
                        {item.initials}
                      </span>
                    </figcaption>
                  </figure>
                ))
              )}
            </div>
          </div>

          <div className="brand__inset trust">
            <div className="trust__rule">
              <span className="trust__label">Trusted by lifters that train</span>
            </div>
            <div className="marks" aria-label="Partner gym clubs">
              <div className="marks__row">
                <span className="mark">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path
                      d="M12 1.5c.6 5.2 3.3 7.9 8.5 8.5v0c-5.2.6-7.9 3.3-8.5 8.5c-.6-5.2-3.3-7.9-8.5-8.5c5.2-.6 7.9-3.3 8.5-8.5Z"
                      transform="translate(0 2)"
                    />
                  </svg>
                  Ironworks
                </span>
                <span className="mark">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 13l8-7 8 7" />
                    <path d="M4 19l8-7 8 7" />
                  </svg>
                  ApexRack
                </span>
                <span className="mark">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
                    <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
                  </svg>
                  VelumFit
                </span>
                <span className="mark mark--word">goldbar</span>
              </div>
              <div className="marks__row">
                <span className="mark">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M2.5 9c2.4-2.4 4.8-2.4 7.2 0s4.8 2.4 7.2 0 3.4-1.6 4.6-1.2" />
                    <path d="M2.5 16c2.4-2.4 4.8-2.4 7.2 0s4.8 2.4 7.2 0 3.4-1.6 4.6-1.2" />
                  </svg>
                  Pulse
                </span>
                <span className="mark">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
                    <circle cx="11" cy="13" r="7" />
                    <circle cx="19.5" cy="4.5" r="2.5" fill="currentColor" stroke="none" />
                  </svg>
                  TitanGym
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="brand__inset brand__bottom">
          <p className="legal">© 2026 FitGenAI, Inc. All rights reserved.</p>
        </div>
      </aside>

      {/* ============================ AUTH PANEL ============================ */}
      <main className="auth" id="top">
        <div className="auth__main">
          <section className="panel" aria-labelledby="signin-title">
            {resetToken ? (
              <>
                <h1 className="panel__title" id="signin-title">
                  Choose a new password.
                </h1>
                <p className="panel__sub">Pick something at least 8 characters long.</p>

                <form className="form" onSubmit={handleSubmit} noValidate>
                  <div className="field">
                    <label className="label" htmlFor="password">
                      New password
                    </label>
                    <div className="control">
                      <input
                        className="input"
                        style={{ paddingLeft: "10px" }}
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Enter a new password"
                        minLength={8}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="row">
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={showPassword}
                        onChange={(e) => setShowPassword(e.target.checked)}
                      />
                      <span className="check__box" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      </span>
                      <span className="check__text">Show password</span>
                    </label>
                    <button className="link-strong" type="button" onClick={leaveResetMode}>
                      Back to sign in
                    </button>
                  </div>
                  <div className="cta-slot">
                    <button className="cta" type="submit" disabled={submitting}>
                      {submitting ? "Please wait..." : "Update password"}
                    </button>
                  </div>
                </form>

                {statusMessage && (
                  <div className="status-note" role="status" aria-live="polite">
                    {statusMessage}
                  </div>
                )}
              </>
            ) : (
              <>
            <h1 className="panel__title" id="signin-title">
              {isLogin ? "Hello again!" : "Create your account."}
            </h1>
            <p className="panel__sub">
              {isLogin
                ? "Sign in to carry on."
                : "Your personalized fitness journey starts here."}
            </p>

            <div className="passkey-slot">
              <button
                className="passkey"
                type="button"
                onClick={() =>
                  setStatusMessage("Passkey prompt ready — connect WebAuthn when your backend is wired.")
                }
              >
                <svg
                  className="passkey__icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" />
                  <path d="M14 13.12c0 2.38 0 6.38-1 8.88" />
                  <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" />
                  <path d="M2 12a10 10 0 0 1 18-6" />
                  <path d="M2 16h.01" />
                  <path d="M21.8 16c.2-2 .131-5.354 0-6" />
                  <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" />
                  <path d="M8.65 22c.21-.66.45-1.32.57-2" />
                  <path d="M9 6.8a6 6 0 0 1 9 5.2v2" />
                </svg>
                <span className="passkey__label">Unlock using a passkey</span>
                <span className="pill">Most secure</span>
              </button>
            </div>

            <div className="or or--top" role="separator">
              <span>Or use your password</span>
            </div>

            <form className="form" onSubmit={handleSubmit} noValidate>
              {!isLogin && (
                <div className="field">
                  <label className="label" htmlFor="name">
                    Full name
                  </label>
                  <div className="control">
                    <svg
                      className="control__icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
                    </svg>
                    <input
                      className="input"
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="field">
                <label className="label" htmlFor="identity">
                  Email address
                </label>
                <div className="control">
                  <svg
                    className="control__icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <input
                    className="input"
                    id="identity"
                    name="identity"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label className="label" htmlFor="password">
                  Password
                </label>
                <div className="control">
                  <svg
                    className="control__icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    className="input"
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    placeholder="Enter your password"
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    className="reveal"
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    aria-controls="password"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                        <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                        <path d="m2 2 20 20" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {isLogin && (
                <div className="row">
                  <label className="check">
                    <input
                      type="checkbox"
                      name="remember"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span className="check__box" aria-hidden="true">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </span>
                    <span className="check__text">Remember me</span>
                  </label>
                  <button
                    className="link-strong"
                    type="button"
                    onClick={handleForgotPassword}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <div className="cta-slot">
                <button className="cta" type="submit" disabled={submitting}>
                  {submitting ? "Please wait..." : isLogin ? "Sign in" : "Create account"}
                </button>
              </div>
            </form>

            {statusMessage && (
              <div className="status-note" role="status" aria-live="polite">
                {statusMessage}
              </div>
            )}

            <div className="or" role="separator">
              <span>Or continue with</span>
            </div>

            <div className="providers">
              {PROVIDERS.map((provider) => (
                <button
                  key={provider}
                  className="provider"
                  type="button"
                  onClick={() => setStatusMessage(`${provider} sign-in selected — connect OAuth next.`)}
                >
                  <svg
                    className="provider__mark"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                    <path d="m10 17 5-5-5-5" />
                    <path d="M15 12H3" />
                  </svg>
                  <span>Continue with {provider}</span>
                </button>
              ))}
            </div>

            <p className="switch">
              {isLogin ? "No FitGenAI account yet? " : "Already training with FitGenAI? "}
              <button
                type="button"
                onClick={() => {
                  setIsLogin((prev) => !prev);
                  setStatusMessage("");
                }}
              >
                {isLogin ? "Create a free account" : "Sign in"}
              </button>
            </p>
              </>
            )}
          </section>
        </div>

        <nav className="auth__foot" aria-label="Legal and home navigation">
          <button className="auth-home-link" type="button" onClick={() => setShowLanding(true)}>Back to homepage</button>
          <a href="#terms">Terms</a>
          <a href="#privacy">Privacy</a>
          <a href="#support">Support</a>
        </nav>
      </main>
    </div>
  );
}

export default App;
