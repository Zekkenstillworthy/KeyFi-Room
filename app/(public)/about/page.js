import Card from "@/components/Card";
import Image from "next/image"; // Import the Image component

export default function AboutPage() {
  return (
    <div className="space-y-8 mt-8">
      {/* 1. BRANDED HEADER */}
      <h1 className="text-4xl font-extrabold text-brand-maroon">
        About KeyFiRoom
      </h1>

      {/* 2. NEW 2-COLUMN GRID LAYOUT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="transition-all duration-300 hover:scale-105 hover:shadow-2xl">
          {/* Branded sub-header */}
          <h2 className="text-2xl font-bold text-brand-maroon">Our Mission</h2>
          <p className="text-base text-gray-700">
            This project aims to digitize and simplify the borrowing and returning
            of room keys within the College of Computer Studies. It replaces
            insecure manual logbooks with a secure, real-time digital system
            that provides convenience and accountability.
          </p>
        </Card>

        <Card className="transition-all duration-300 hover:scale-105 hover:shadow-2xl">
          {/* Branded sub-header */}
          <h2 className="text-2xl font-bold text-brand-maroon">Project Background</h2>
          <p className="text-base text-gray-700">
            As part of our course requirement in ITEP 414 – System
            Administration and Maintenance, we were tasked to develop a system
            that solves a real-world problem within our college.
          </p>
        </Card>
      </div>

      {/* 3. FULL-WIDTH CARD WITH LOGO */}
      <Card className="transition-all duration-300 hover:scale-105 hover:shadow-2xl">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* CCS Logo */}
          <div className="flex-shrink-0">
            <Image
              src="/ccs-logo.png"
              alt="CCS SBO Logo"
              width={100}
              height={100}
              className="rounded-full"
            />
          </div>
          {/* Text Content */}
          <div>
            <h2 className="text-2xl font-bold text-brand-maroon">Meet the Developers</h2>
            <br />
            <p className=" text-gray-700">
              We are the BSIT 4D – Network Administrator students from the
              Bachelor of Science in Information Technology program at Laguna
              State Polytechnic University (LSPU).
            </p>
            <br />
            {/* THIS IS THE CORRECTED PARAGRAPH */}
            <p className=" font-semibold text-gray-800">
              This project is submitted in fulfillment of our course, with
              guidance from our advisers and approval from the Dean of the
              College of Computer Studies, Francis F. Balahadia, DIT.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}