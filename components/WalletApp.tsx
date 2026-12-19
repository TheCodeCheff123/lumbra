"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { clearSent } from "@/lib/wallet";
import { deleteVault, hasVault, saveVault } from "@/lib/vault";
import { Dashboard } from "./Dashboard";
import { Logo } from "./Logo";
import { Create, Import, Unlock, Welcome } from "./Onboarding";

const IDLE_MS = 10 * 60 * 1000;

type Screen = "welcome" | "create" | "import" | "locked";

export function WalletApp({ start }: { start: "welcome" | "create" | "import" }) {
  const [screen, setScreen] = useState<Screen>(() => (hasVault() ? "locked" : start));
  // The decrypted phrase lives in memory only, and is dropped on lock.
  const [phrase, setPhrase] = useState<string | null>(null);

  const lock = useCallback(() => {
    setPhrase(null);
    setScreen("locked");
  }, []);

  useEffect(() => {
    if (!phrase) return;
    let last = Date.now();
    const touch = () => {
      // A sleeping laptop pauses timers, so check the clock on the first activity too.
      if (Date.now() - last > IDLE_MS) lock();
      else last = Date.now();
    };
    const events = ["pointerdown", "pointermove", "keydown", "visibilitychange"];
    events.forEach((e) => document.addEventListener(e, touch));
    const timer = setInterval(() => Date.now() - last > IDLE_MS && lock(), 5000);
    return () => {
      events.forEach((e) => document.removeEventListener(e, touch));
      clearInterval(timer);
    };
  }, [phrase, lock]);

  async function finish(newPhrase: string, password: string) {
    if (hasVault()) throw new Error("A wallet already exists on this device. Reload to unlock it.");
    await saveVault(newPhrase, password);
    setPhrase(newPhrase);
  }

  function forget(address?: string) {
    if (address) clearSent(address);
    deleteVault();
    setPhrase(null);
    setScreen("welcome");
  }

  if (phrase) return <Dashboard phrase={phrase} onLock={lock} onForget={forget} />;

  return (
    <div className="gate">
      <Link href="/" aria-label="Lumbra home"><Logo /></Link>
      <main className="card">
        {screen === "welcome" && <Welcome onPick={setScreen} />}
        {screen === "create" && <Create onBack={() => setScreen("welcome")} onDone={finish} />}
        {screen === "import" && <Import onBack={() => setScreen("welcome")} onDone={finish} />}
        {screen === "locked" && <Unlock onOpen={setPhrase} onForget={() => forget()} />}
      </main>
      <p className="testnote">Test networks only. Don’t import a phrase that holds real money.</p>
    </div>
  );
}
