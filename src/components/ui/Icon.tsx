const shapes = {
  panel: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M14 4v16" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" width="13" height="13" rx="2.5" />
      <path d="M15.5 5V4.5A1.5 1.5 0 0014 3H5a2 2 0 00-2 2v9a1.5 1.5 0 001.5 1.5H5" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="7.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  arrow: (
    <>
      <path d="M4 12h16m-7-7 7 7-7 7" />
    </>
  ),
  back: (
    <>
      <path d="M20 12H4m7 7-7-7 7-7" />
    </>
  ),
  down: (
    <>
      <path d="m6 9 6 6 6-6" />
    </>
  ),
  day: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M7 3v4m10-4v4M3 10h18m-11 5h4m-2-2v4" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>
  ),
  moon: (
    <>
      <path d="M21 13A9 9 0 1111 3a7.5 7.5 0 0010 10Z" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 7 0 0116 0" />
    </>
  ),
  check: (
    <>
      <path d="m4 12 5 5L20 6" />
    </>
  ),
  add: (
    <>
      <path d="M12 4v16M4 12h16" />
    </>
  ),
  bookmark: (
    <>
      <path d="M6 4a1 1 0 011-1h10a1 1 0 011 1v17l-6-4-6 4z" />
    </>
  ),
  compare: (
    <>
      <path d="M3 6h13m-4-4 4 4-4 4m9 8H8m4-4-4 4 4 4" />
    </>
  ),
  terminal: (
    <>
      <path d="m4 5 7 7-7 7m9-1h7" />
    </>
  ),
  sliders: (
    <>
      <path d="M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0" />
    </>
  ),
  writing: (
    <>
      <path d="m4 16 13-13 4 4-13 13-5 1zM14 6l4 4" />
    </>
  ),
  coding: (
    <>
      <path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 4l-4 16" />
    </>
  ),
  marketing: (
    <>
      <path d="M3 9l13-5v16L3 15zM5 16l2 5h3l-1-4M20 9l2-1m-2 7 2 1" />
    </>
  ),
  'image-generation': (
    <>
      <path d="M3 4h18v16H3zM3 17l5-5 4 4 3-3 6 6M15 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0" />
    </>
  ),
  business: (
    <>
      <path d="M3 7h18v13H3zM9 7V4h6v3M3 11l9 3 9-3m-9 1v4" />
    </>
  ),
  'data-analysis': (
    <>
      <path d="M4 4v16h17M9 15v-4m5 4V5m5 10V8" />
    </>
  ),
  education: (
    <>
      <path d="m2 9 10-5 10 5-10 5zM6 12v5q6 5 12 0v-5m4-3v7" />
    </>
  ),
  creative: (
    <>
      <path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3zM4 2v4M2 4h4" />
    </>
  ),
  book: (
    <>
      <path d="M12 6Q6 3 2 5v14q5-2 10 1 5-3 10-1V5q-4-2-10 1v14" />
    </>
  ),
  page: (
    <>
      <path d="M5 3h10l4 4v14H5zM9 11h6m-6 4h6M14 3v5h5" />
    </>
  ),
  folder: (
    <>
      <path d="M3 5h7l2 3h9v12H3zM3 11h18" />
    </>
  ),
  menu: (
    <>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </>
  ),
};
export type IconName = keyof typeof shapes;
export default function Icon({ name }: { name: IconName }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shapes[name]}
    </svg>
  );
}
