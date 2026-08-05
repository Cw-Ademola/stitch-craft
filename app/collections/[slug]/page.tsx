import Image from "next/image";

import { notFound } from "next/navigation";

import { collections } from "../../data/collections";

type PageProps = {

  params: Promise<{

    slug: string;

  }>;

};

export default async function CollectionDetails({

  params,

}: PageProps) {

  const { slug } = await params;

  console.log("Slug:", slug);

  const collection = collections.find(

    (item) => item.slug === slug

  );

  console.log("Collection:", collection);

  if (!collection) {

    notFound();

  }

  return (
    <main className="bg-[var(--background)]">
      {/* Hero Banner */}
      <section className="relative h-[500px]">
        <Image
          src={collection.image}
          alt={collection.title}
          fill
          className="object-contain"
        />

        <div className="absolute inset-0 bg-black/60" />

        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-center text-5xl font-bold text-white md:text-6xl">
            {collection.title}
          </h1>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-4xl font-bold text-[var(--foreground)]">
          About this Collection
        </h2>

        <p className="mt-6 text-lg leading-8 text-[var(--muted)]">
          {collection.description}
        </p>

        <div className="mt-12 flex flex-wrap gap-6">
          <button className="rounded-lg bg-[var(--primary)] px-8 py-4 font-semibold text-white transition hover:opacity-90">
            Book Appointment
          </button>

          <button className="rounded-lg border border-[var(--primary)] px-8 py-4 font-semibold text-[var(--primary)] transition hover:bg-[var(--primary)] hover:text-white">
            Request Custom Design
          </button>
        </div>
      </section>
    </main>
  );
}