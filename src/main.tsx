import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import "@fontsource-variable/inter/index.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "./styles.css";
import { Setup } from "./Profile";
import { Dashboard } from "./Dashboard";
import { type Profile, localDay } from "./model";
import { repository, type Data } from "./storage";

function App() {
  const [data, setData] = useState<Data | null>(() => {
    try {
      return repository.read();
    } catch {
      return null;
    }
  });
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState<Profile | "new">();
  const [, setToday] = useState(localDay);
  useEffect(() => {
    const interval = setInterval(() => setToday(localDay()), 15000);
    const stop = repository.subscribe(() => {
      try {
        setData(repository.read());
        setEditing(undefined);
      } catch {
        setData(null);
      }
    });
    return () => {
      stop();
      clearInterval(interval);
    };
  }, []);
  if (!data)
    return (
      <main className="main">
        <h1>Storage unavailable</h1>
        <p>
          Enable site storage or check your browser data, then reload. Existing
          data has been left untouched.
        </p>
      </main>
    );
  function commit(next: Data) {
    setData(next);
    try {
      repository.write(next);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  const a =
    data.accounts.find((a) => a.profile.id === data.selected) ||
    data.accounts[0];
  return (
    <>
      {failed && (
        <div role="alert" className="error">
          Changes are only in memory. Free some browser storage, then{" "}
          <button onClick={() => commit(data)}>retry saving</button>.
        </div>
      )}
      {!a || editing ? (
        <Setup
          initial={editing === "new" ? undefined : editing}
          cancel={a ? () => setEditing(undefined) : undefined}
          save={(profile) => {
            const accounts = data.accounts.some(
              (x) => x.profile.id === profile.id,
            )
              ? data.accounts.map((x) =>
                  x.profile.id === profile.id ? { ...x, profile } : x,
                )
              : [...data.accounts, { profile, history: [], calendar: {} }];
            commit({ ...data, accounts, selected: profile.id });
            setEditing(undefined);
            window.scrollTo(0, 0);
          }}
        />
      ) : (
        <Dashboard
          key={a.profile.id}
          a={a}
          accounts={data.accounts}
          update={(next) =>
            commit({
              ...data,
              accounts: data.accounts.map((x) => (x === a ? next : x)),
            })
          }
          select={(selected) => commit({ ...data, selected })}
          setup={(p) => {
            setEditing(p || "new");
            window.scrollTo(0, 0);
          }}
          remove={() => {
            const accounts = data.accounts.filter((x) => x !== a);
            commit({
              ...data,
              accounts,
              selected: accounts[0]?.profile.id || "",
            });
          }}
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register(import.meta.env.BASE_URL + "sw.js")
    .catch(() => console.warn("Offline cache unavailable."));
