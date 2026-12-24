// NU monogram: the N's diagonal flows into the curve of the U.
export default function Logo({ size = 44 }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
      <rect width="56" height="56" rx="13" fill="#003135" />
      <g fill="none" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
        <path className="logo-n" d="M12 41V15L30 37" stroke="#0FA4AF" />
        <path className="logo-u" d="M28 15V32a8 8 0 0 0 16 0V15" stroke="#fff" />
      </g>
    </svg>
  );
}
