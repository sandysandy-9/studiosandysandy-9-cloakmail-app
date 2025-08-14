import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 2a2.3 2.3 0 0 0-1.8 3.8l-5 8.3A2.3 2.3 0 0 0 7 18h10a2.3 2.3 0 0 0 1.8-4l-5-8.2A2.3 2.3 0 0 0 12 2Z" />
      <path d="M7 18h10" />
      <path d="M10 22h4" />
      <path d="M12 14v-4" />
      <path d="M12 2v-2" />
    </svg>
  );
}
