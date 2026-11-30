export function SchoolCrest({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Lambang SMAN 2 Pangkep"
    >
      <path
        d="M32 4L56 12V31C56 45.2 45.4 55.6 32 60C18.6 55.6 8 45.2 8 31V12L32 4Z"
        fill="#0F5132"
        stroke="#0A3622"
        strokeWidth="2.5"
      />
      <path
        d="M32 8.5L51.5 15V30.8C51.5 42.5 42.8 51.2 32 55.2C21.2 51.2 12.5 42.5 12.5 30.8V15L32 8.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M32 11.5L48.5 17V30.5C48.5 40.5 41.2 48.2 32 51.8C22.8 48.2 15.5 40.5 15.5 30.5V17L32 11.5Z"
        fill="#ECFDF5"
        stroke="#0F5132"
        strokeWidth="1.2"
      />
      {/* Open Book */}
      <path
        d="M20 33.5C24 31.8 28.2 32.2 32 34.5C35.8 32.2 40 31.8 44 33.5V41.5C40 39.8 35.8 40.2 32 42.5C28.2 40.2 24 39.8 20 41.5V33.5Z"
        fill="#0F5132"
      />
      <path d="M32 34.5V42.5" stroke="#FFFFFF" strokeWidth="1.2" />
      {/* Torch / Flame */}
      <path
        d="M32 15.5C34.2 18.2 35.2 20.5 33.8 22.8C33.3 23.7 32.6 24.3 32 24.8C31.4 24.3 30.7 23.7 30.2 22.8C28.8 20.5 29.8 18.2 32 15.5Z"
        fill="#D97706"
      />
      <rect x="30.8" y="25" width="2.4" height="5.5" rx="0.8" fill="#0F5132" />
      {/* Top Stars */}
      <circle cx="24" cy="21" r="1.4" fill="#0F5132" />
      <circle cx="40" cy="21" r="1.4" fill="#0F5132" />
    </svg>
  );
}
