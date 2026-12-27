interface LogoMarkProps {
  className?: string;
}

/**
 * Custom ResuMate mark: a crisp resume sheet wrapped in a sweeping "R" stroke
 * with a subtle four-point spark, styled in the site's deep teal palette.
 */
export function LogoMark({ className = 'w-9 h-9' }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Document body */}
      <path
        d="M11 8.5C11 6.84315 12.3431 5.5 14 5.5H23.2L29.5 11.8V29.5C29.5 31.1569 28.1569 32.5 26.5 32.5H14C12.3431 32.5 11 31.1569 11 29.5V8.5Z"
        fill="#FFFFFF"
        stroke="#1F6F5C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Folded corner */}
      <path
        d="M23 5.5V10.5C23 11.3284 23.6716 12 24.5 12H29.5"
        fill="#D9ECE6"
        stroke="#1F6F5C"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Text lines */}
      <path
        d="M15.5 16.5H23.5M15.5 21H25M15.5 25.5H20.5"
        stroke="#1F6F5C"
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.72"
      />
      {/* Dynamic swooping ribbon / "R" tail */}
      <path
        d="M6.5 28.5C11 34.5 22.5 34.8 33.5 20.5"
        stroke="#134637"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M23.5 29.8L29.5 36"
        stroke="#1F6F5C"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Four-point spark */}
      <path
        d="M34 5.5L35 8.8L38.3 9.8L35 10.8L34 14.1L33 10.8L29.7 9.8L33 8.8L34 5.5Z"
        fill="#B45309"
      />
    </svg>
  );
}
