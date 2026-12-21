export default function Logo({ className = "h-6 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 52" className={className} fill="currentColor" aria-hidden>
      <path fillRule="evenodd" clipRule="evenodd" d="M 0 0 H 26 C 35.5 0 40.5 5.5 40.5 13.5 C 40.5 19.8 36.5 24.2 29.5 25.5 C 37.5 27 42.5 32.2 42.5 40.5 C 42.5 49 35.8 52 26 52 H 0 V 0 Z M 12 10 V 20 H 24.5 C 28.5 20 30.5 18 30.5 15 C 30.5 12 28.5 10 24.5 10 H 12 Z M 12 30 V 42 H 25.5 C 29.8 42 32 39.8 32 36 C 32 32.2 29.8 30 25.5 30 H 12 Z M 74 0 C 88.36 0 100 11.64 100 26 C 100 40.36 88.36 52 74 52 C 59.64 52 48 40.36 48 26 C 48 11.64 59.64 0 74 0 Z M 74 12 C 66.27 12 60 18.27 60 26 C 60 33.73 66.27 40 74 40 C 81.73 40 88 33.73 88 26 C 88 18.27 81.73 12 74 12 Z" />
    </svg>
  );
}
