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
  const setupSkipKey = `fitgenai_profile_setup_skipped_${user.id}`;
  const [setupSkipped, setSetupSkipped] = useState(() => {
    try {
      return window.localStorage.getItem(setupSkipKey) === "true";
    } catch {
      return false;
    }
  });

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
    setSetupSkipped(false);
    try {
      window.localStorage.removeItem(setupSkipKey);
    } catch {
      // Saving the profile on the server is the source of truth.
    }
  };

  const skipSetup = () => {
    setSetupSkipped(true);
    try {
      window.localStorage.setItem(setupSkipKey, "true");
    } catch {
      // The user can still continue for this session if storage is unavailable.
    }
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

        {needsSetup && !setupSkipped && <ProfileForm onSave={handleSave} onSkip={skipSetup} />}

        {needsSetup && setupSkipped && (
          <section className="pf-card pf-setup-paused" aria-labelledby="setup-paused-title">
            <h1 className="pf-title" id="setup-paused-title">Welcome to FitGenAI, {user.full_name.split(" ")[0]}</h1>
            <p className="pf-sub">Your profile is not set up yet, so personalized targets are on hold. You can finish setup whenever you’re ready.</p>
            <button type="button" className="pf-btn" onClick={() => setSetupSkipped(false)}>
              Complete profile setup
            </button>
          </section>
        )}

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
