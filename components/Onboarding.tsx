"use client";

import { useState, type FormEvent } from "react";
import { accountFrom, newPhrase, normalisePhrase } from "@/lib/wallet";
import { openVault } from "@/lib/vault";

type Done = (phrase: string, password: string) => Promise<void>;

export function Words({ phrase }: { phrase: string }) {
  return <ol className="words">{phrase.split(" ").map((w, i) => <li key={i}>{w}</li>)}</ol>;
}

export function Welcome({ onPick }: { onPick: (s: "create" | "import") => void }) {
  return (
    <>
      <h1>Set up your wallet</h1>
      <p>Start fresh, or bring a wallet you already have.</p>
      <button className="btn dark wide" onClick={() => onPick("create")}>Create a new wallet</button>
      <button className="btn line wide" onClick={() => onPick("import")}>Use a recovery phrase</button>
    </>
  );
}

function PasswordForm({ phrase, onDone }: { phrase: string; onDone: Done }) {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 10) return setError("Use at least 10 characters.");
    if (password !== again) return setError("The two passwords don’t match.");
    setBusy(true);
    try {
      await onDone(phrase, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The wallet couldn’t be saved.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h1>Choose a password</h1>
      <p>It unlocks Lumbra on this device. It can’t be reset, so keep your words safe too.</p>
      <label>Password
        <input id="new-password" type="password" autoComplete="new-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <label>Password again
        <input id="repeat-password" type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn dark wide" disabled={busy}>{busy ? "Locking it up…" : "Finish"}</button>
    </form>
  );
}

/** Three different word positions to quiz, in order. */
function pickThree() {
  const picks = new Set<number>();
  while (picks.size < 3) picks.add(crypto.getRandomValues(new Uint8Array(1))[0] % 12);
  return [...picks].sort((a, b) => a - b);
}

export function Create({ onBack, onDone }: { onBack: () => void; onDone: Done }) {
  const [phrase] = useState(newPhrase);
  const [quiz] = useState(pickThree);
  const [step, setStep] = useState<"show" | "check" | "password">("show");
  const [shown, setShown] = useState(false);
  const [answers, setAnswers] = useState(["", "", ""]);
  const [error, setError] = useState("");

  if (step === "password") return <PasswordForm phrase={phrase} onDone={onDone} />;

  if (step === "check") {
    const words = phrase.split(" ");
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const ok = quiz.every((n, i) => answers[i].trim().toLowerCase() === words[n]);
          if (ok) setStep("password");
          else setError("Those don’t match. Check the words you wrote down.");
        }}
      >
        <button type="button" className="back" onClick={() => setStep("show")}>Back to the words</button>
        <h1>Check your copy</h1>
        <p>Type these three words from the list you wrote down.</p>
        {quiz.map((n, i) => (
          <label key={n}>Word {n + 1}
            <input
              id={`word-${i + 1}`} autoComplete="off" autoCapitalize="none" spellCheck={false} value={answers[i]}
              onChange={(e) => setAnswers(answers.map((a, j) => (j === i ? e.target.value : a)))}
            />
          </label>
        ))}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn dark wide">Continue</button>
      </form>
    );
  }

  return (
    <>
      <button className="back" onClick={onBack}>Back</button>
      <h1>Write down your twelve words</h1>
      <p>Anyone with these words can take everything in the wallet. Keep them on paper, in order.</p>
      {shown ? <Words phrase={phrase} /> : (
        <button className="cover" onClick={() => setShown(true)}>Show my words<span>Make sure nobody is looking</span></button>
      )}
      <button className="btn dark wide" disabled={!shown} onClick={() => setStep("check")}>I wrote them down</button>
    </>
  );
}

export function Import({ onBack, onDone }: { onBack: () => void; onDone: Done }) {
  const [text, setText] = useState("");
  const [phrase, setPhrase] = useState("");
  const [error, setError] = useState("");

  if (phrase) return <PasswordForm phrase={phrase} onDone={onDone} />;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (accountFrom(text)) setPhrase(normalisePhrase(text));
        else setError("That isn’t a valid recovery phrase. Check the spelling and the order.");
      }}
    >
      <button type="button" className="back" onClick={onBack}>Back</button>
      <h1>Enter your recovery phrase</h1>
      <p>Type 12 to 24 words with a space between each. They stay on this device.</p>
      <label>Recovery phrase
        <textarea id="phrase" rows={4} autoComplete="off" autoCapitalize="none" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn dark wide">Continue</button>
    </form>
  );
}

export function Unlock({ onOpen, onForget }: { onOpen: (phrase: string) => void; onForget: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      onOpen(await openVault(password));
    } catch {
      setError("That password didn’t work.");
      setBusy(false);
    }
  }

  if (forgot) {
    return (
      <>
        <button className="back" onClick={() => setForgot(false)}>Back</button>
        <h1>Remove this wallet?</h1>
        <p>You can restore it afterwards with your twelve words. Without them, whatever is in it is gone for good.</p>
        <button className="btn danger wide" onClick={onForget}>Remove from this device</button>
      </>
    );
  }

  return (
    <form onSubmit={submit}>
      <h1>Welcome back</h1>
      <label>Password
        <input id="password" type="password" autoComplete="current-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn dark wide" disabled={busy || !password}>{busy ? "Unlocking…" : "Unlock"}</button>
      <button type="button" className="back" onClick={() => setForgot(true)}>I forgot my password</button>
    </form>
  );
}
