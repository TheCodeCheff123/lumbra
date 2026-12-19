"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

const Loading = () => <p className="loading" role="status">Opening Lumbra…</p>;

// The wallet needs localStorage and WebCrypto, so it only ever renders in the browser.
const WalletApp = dynamic(() => import("./WalletApp").then((m) => m.WalletApp), { ssr: false, loading: Loading });

// The site is exported as static files, so ?start= is read here and not on a server.
function Start() {
  const start = useSearchParams().get("start");
  return <WalletApp start={start === "create" || start === "import" ? start : "welcome"} />;
}

export const WalletLoader = () => <Suspense fallback={<Loading />}><Start /></Suspense>;
