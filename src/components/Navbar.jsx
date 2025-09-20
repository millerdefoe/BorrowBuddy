import { useState } from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const Logo = () => (
    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 p-1 text-neutral-50">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 576 512"
        fill="currentColor"
      >
        <path d="M268.9 85.2L152.3 214.8c-4.6 5.1-4.4 13 .5 17.9 30.5 30.5 80 30.5 110.5 0l31.8-31.8c4.2-4.2 9.5-6.5 14.9-6.9 6.8-.6 13.8 1.7 19 6.9L505.6 376 576 320 576 32 464 96 440.2 80.1C424.4 69.6 405.9 64 386.9 64l-70.4 0c-1.1 0-2.3 0-3.4 .1-16.9 .9-32.8 8.5-44.2 21.1zM116.6 182.7L223.4 64 183.8 64c-25.5 0-49.9 10.1-67.9 28.1L112 96 0 32 0 320 156.4 450.3c23 19.2 52 29.7 81.9 29.7l15.7 0-7-7c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l41 41 9 0c19.1 0 37.8-4.3 54.8-12.3L359 441c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l32 32 17.5-17.5c8.9-8.9 11.5-21.8 7.6-33.1l-137.9-136.8-14.9 14.9c-49.3 49.3-129.1 49.3-178.4 0-23-23-23.9-59.9-2.2-84z" />
      </svg>
    </div>
  );

  const BurgerIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="currentColor"
      className={`h-6 w-6 ${isOpen ? "hidden" : "block"}`}
      viewBox="0 0 16 16"
    >
      <path
        fillRule="evenodd"
        d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"
      />
    </svg>
  );
  const CloseIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="currentColor"
      className={`h-6 w-6 ${isOpen ? "block" : "hidden"}`}
      viewBox="0 0 16 16"
    >
      <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
    </svg>
  );
  return (
    <nav className="flex w-full flex-col p-2 md:flex-row md:items-center md:justify-between md:p-4">
      <div className="flex items-center justify-center p-4">
        <div className="flex gap-2">
          <Logo></Logo>
          <p className="text-2xl font-semibold">BorrowBuddy</p>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="ml-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm p-1 hover:bg-gray-50 hover:outline-1 hover:outline-gray-300 active:bg-gray-100 md:hidden"
        >
          <BurgerIcon></BurgerIcon>
          <CloseIcon></CloseIcon>
        </button>
      </div>

      <div
        className={`grid w-full transform grid-cols-1 items-center justify-end gap-2 overflow-hidden transition-all duration-300 ease-in-out md:flex md:max-h-screen md:scale-100 md:gap-4 ${
          isOpen ? "max-h-screen scale-100" : "max-h-0 scale-95"
        }`}
      >
        <Link
          draggable={false}
          className="flex items-center justify-center py-1 transition hover:bg-gray-100 md:rounded-sm md:p-2"
          to="home"
        >
          Home
        </Link>
        <Link
          draggable={false}
          className="flex items-center justify-center py-1 transition hover:bg-gray-100 md:rounded-sm md:p-2"
          to="products"
        >
          Products
        </Link>
        <Link
          draggable={false}
          className="flex items-center justify-center py-1 transition hover:bg-gray-100 md:rounded-sm md:p-2"
          to="favourites"
        >
          Favourites
        </Link>
        <Link
          draggable={false}
          className="flex items-center justify-center py-1 transition hover:bg-gray-100 md:rounded-sm md:p-2"
          to="contact"
        >
          Contact
        </Link>
        <Link
          draggable={false}
          className="flex max-w-24 items-center justify-center justify-self-center rounded-sm bg-green-600 px-4 py-2 !text-gray-50 transition hover:bg-green-700 active:bg-green-800"
          to="profile"
        >
          Profile
        </Link>
      </div>
    </nav>
  );
}
