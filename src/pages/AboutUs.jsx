import React from "react";

export default function AboutUs() {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-4 text-green-700">About BorrowBuddy</h1>
      <p className="text-gray-700 leading-relaxed mb-6">
        <strong>BorrowBuddy</strong> is a peer-to-peer platform designed to make
        borrowing and lending everyday items simple, secure, and sustainable.
        Our goal is to reduce overconsumption and waste while building stronger,
        more connected communities.
      </p>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-green-600 mb-2">Our Vision</h2>
        <p className="text-gray-700 leading-relaxed">
          We envision a world where communities share resources responsibly,
          reducing environmental strain and promoting sustainable consumption and
          production in line with the <strong>United Nations Sustainable Development Goals (SDG 11 & 12)</strong>.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-green-600 mb-2">How It Works</h2>
        <p className="text-gray-700 leading-relaxed mb-2">
          BorrowBuddy connects people who need short-term access to household
          items, tools, or equipment with others who already have them.
          Lenders list their available items, while borrowers can search,
          request, and place a refundable deposit to borrow them securely.
        </p>
        <p className="text-gray-700 leading-relaxed">
          A built-in reputation system and deposit model encourage responsible
          borrowing and trustworthy community interactions.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-green-600 mb-2">Our Mission</h2>
        <p className="text-gray-700 leading-relaxed">
          We aim to make it easier for individuals to access what they need
          without unnecessary spending or waste. By fostering trust-based
          sharing, BorrowBuddy helps reduce manufacturing demand, lower
          household costs, and create sustainable, circular economies.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-green-600 mb-2">Our Team</h2>
        <p className="text-gray-700 leading-relaxed">
          BorrowBuddy is developed by{" "}
          <strong>
            Arwa Khaddour, Brandon Lee, Razan Siraj, Spyridon Giakoumatos, and
            Sushruth Muthukrishnan
          </strong>{" "}
          as part of the <em>Agile Software Project Management (DAT257)</em>{" "}
          course at Chalmers University of Technology.  
          Together, we strive to combine usability, sustainability, and
          community-driven design.
        </p>
      </section>

      <p className="text-gray-500 text-sm mt-6">
        © 2025 BorrowBuddy · All rights reserved
      </p>
    </div>
  );
}
