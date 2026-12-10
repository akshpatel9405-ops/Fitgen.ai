import { useEffect, useState } from "react";
import { api } from "./api";
import ProfileForm from "./ProfileForm";
import Dashboard from "./Dashboard";
import "./home.css";

function Logo() {
  return (
    <span className="pf-logo">
      <span className="pf-logo__mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="#030712" strokeWidth="2.2" strokeLinecap="round">
          <path d="M6 7v10M18 7v10M3.5 9.5v5M20.5 9.5v5M6 12h12" />
        </svg>
      </span>
      fitgenai.
    </span>
  );
}

// Shown after sign-in. New users see profile setup; others see their targets.
export default function Home({ user, onLogout }) {
  const [data, setData] = useState(null); // { profile, targets }
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    api
      .getProfile()
      .then(setData)
      .catch((err) => {
        if (err.status === 401) onLogout(); // token expired
        else setLoadError(err.message);
      })
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async (profile) => {
    const saved = await api.saveProfile(profile);
    setData(saved);
    setEditing(false);
  };

  const needsSetup = !loading && !loadError && !data?.profile;

  return (
    <div className="pf-page">
      <header className="pf-top">
        <Logo />
        <div className="pf-top__right">
          <span className="pf-top__user">{user.email}</span>
          <button type="button" className="pf-btn pf-btn--small pf-btn--ghost" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </header>

      <main className="pf-main">
        {loading && <p className="pf-sub">Loading...</p>}
        {loadError && <div className="pf-error" role="alert">{loadError}</div>}

        {needsSetup && <ProfileForm onSave={handleSave} />}

        {!loading && data?.profile && editing && (
          <ProfileForm initial={data.profile} onSave={handleSave} onCancel={() => setEditing(false)} />
        )}

        {!loading && data?.profile && !editing && (
          <Dashboard user={user} profile={data.profile} targets={data.targets} onEdit={() => setEditing(true)} />
        )}
      </main>
    </div>
  );
}
