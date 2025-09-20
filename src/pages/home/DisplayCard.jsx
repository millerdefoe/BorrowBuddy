import { useState } from "react";

export default function DisplayCard({
  image,
  alt,
  title,
  price = 0,
  hearted = false,
}) {
  const [isHearted, setIsHearted] = useState(hearted);
  const HeartIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="currentColor"
      className={`${isHearted ? "text-red-600" : "text-gray-400"}`}
      viewBox="0 0 16 16"
    >
      <path
        fill-rule="evenodd"
        d="M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314"
      />
    </svg>
  );
  return (
    <div className="flex flex-col gap-2 rounded-md border-1 border-neutral-200 p-4 shadow-sm">
      <img
        src={image}
        className="max-h-[200px] max-w-[120px] self-center"
        alt={alt}
      />
      <div className="flex">
        <p>{title}</p>
        <button
          className="ml-auto cursor-pointer transition"
          onClick={() => setIsHearted(!isHearted)}
        >
          <HeartIcon></HeartIcon>
        </button>
      </div>
      <p>${price}</p>
    </div>
  );
}
