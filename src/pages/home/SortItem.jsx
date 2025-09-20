import { useState } from "react";

export default function SortItem({ label }) {
  const [selected, setSelected] = useState(false);
  const CheckIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="currentColor"
      viewBox="0 0 16 16"
    >
      <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425z" />
    </svg>
  );
  return (
    <button
      className={`flex cursor-pointer items-center justify-center gap-1 rounded-sm py-1 pr-2 pl-1 text-sm transition ${
        selected ? "bg-gray-700 text-neutral-50" : "bg-gray-100 text-gray-600"
      }`}
      onClick={() => setSelected(!selected)}
    >
      <CheckIcon></CheckIcon>
      {label}
    </button>
  );
}
