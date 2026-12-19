const PATHS = {
  Wallet: "M4 8h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm0 0 11-4v4M16 13.5h.01",
  Send: "M7 17 17 7M9 7h8v8",
  Receive: "M17 7 7 17M15 17H7V9",
  Activity: "M4 12h4l2.5-6 4 12 2.5-6h3",
  Settings: "M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4",
  Copy: "M9 9h11v11H9zM15 9V4H4v11h5",
  Lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width="1.35em" height="1.35em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
