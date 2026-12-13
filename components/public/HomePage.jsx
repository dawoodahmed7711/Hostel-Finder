import Image from "next/image";
import Link from "next/link";
import HomeSearch from "@/components/public/HomeSearch";
import ReviewSection from "@/components/public/ReviewSection";
import Reveal from "@/components/shared/Reveal";
import SiteHeader from "@/components/shared/SiteHeader";

const cities = [
  {
    name: "Bahawalpur",
    detail: "Near IUB & QAMC",
    image: "https://images.unsplash.com/photo-1718183011113-773edd3554aa?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Noor Mahal palace in Bahawalpur, Pakistan",
  },
  {
    name: "Lahore",
    detail: "Near LUMS, UET & PU",
    image: "https://images.unsplash.com/photo-1603491656337-3b491147917c?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Badshahi Mosque in Lahore, Pakistan",
  },
  {
    name: "Islamabad",
    detail: "Near NUST, FAST & QAU",
    image: "https://images.unsplash.com/photo-1608020932658-d0e19a69580b?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Faisal Mosque with the Margalla Hills in Islamabad, Pakistan",
  },
  {
    name: "Multan",
    detail: "Near BZU & Nishtar",
    image: "https://images.unsplash.com/photo-1598461814968-639d9321f483?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Historic shrine gardens in Multan, Pakistan",
  },
  {
    name: "Karachi",
    detail: "Near KU, NED & IBA",
    image: "https://images.unsplash.com/photo-1611068661807-c850d6a24f62?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Mazar-e-Quaid in Karachi, Pakistan",
  },
  {
    name: "Faisalabad",
    detail: "Near UAF & GCUF",
    image: "https://images.unsplash.com/photo-1605535839586-68f3358463a1?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "University of Agriculture gate in Faisalabad, Pakistan",
  },
];

const experiences = [
  {
    title: "Study-ready hostel rooms",
    image: "https://images.unsplash.com/photo-1674162406360-df5ec5eb97e4?auto=format&fit=crop&w=1200&q=80",
    className: "h-56",
  },
  {
    title: "Shared hostel dorm rooms",
    image: "https://images.unsplash.com/photo-1709805619372-40de3f158e83?auto=format&fit=crop&w=1200&q=80",
    className: "h-72",
  },
  {
    title: "Comfortable bunk beds",
    image: "https://images.unsplash.com/photo-1520277739336-7bf67edfa768?auto=format&fit=crop&w=1200&q=80",
    className: "h-80",
  },
  {
    title: "Bright, airy hostel rooms",
    image: "https://images.unsplash.com/photo-1768289269971-6171457bed13?auto=format&fit=crop&w=1200&q=80",
    className: "h-48",
  },
  {
    title: "Bunk beds with study desks",
    image: "https://images.unsplash.com/photo-1787784543094-38d1ad52db3a?auto=format&fit=crop&w=1200&q=80",
    className: "h-full min-h-[320px]",
  },
];

const benefits = [
  ["verified", "Verified hostels", "Browse admin-approved student accommodation with clear listing information."],
  ["location", "Study-friendly locations", "Explore stays in the university cities and neighborhoods that matter to you."],
  ["budget", "Compare your budget", "Review monthly rents in PKR and filter listings to fit your plans."],
  ["room", "Room choices", "Compare room types, availability, and facilities before sending a request."],
  ["booking", "Student-first tools", "Save favorite stays, request bookings, and follow their status online."],
  ["message", "Owner connection", "Send a booking request directly through the platform and follow up with the owner."],
];

const benefitIcons = {
  verified: (
    <>
      <path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  location: (
    <>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  budget: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 9h18M16 14h2" />
      <circle cx="8" cy="14" r="2" />
    </>
  ),
  room: (
    <>
      <path d="M3 19V5m0 10h18v4M3 12h18v3M7 12V9a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3" />
    </>
  ),
  booking: (
    <>
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M8 3v4m8-4v4M4 10h16m-11 5 2 2 4-4" />
    </>
  ),
  message: (
    <>
      <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l-2 2v-6a7.5 7.5 0 1 1 17-3.5Z" />
      <path d="M8 11h8m-8 3h5" />
    </>
  ),
};

const faqs = [
  ["How can I find a hostel?", "Search by hostel name, city, neighborhood, or budget on the Explore Hostels page. You can also filter by facilities."],
  ["Are hostels on the site verified?", "Listings shown publicly have been approved by an administrator. The Verified badge indicates that approval status."],
  ["How do I request a booking?", "Open an approved hostel listing and send a booking request. You can follow the request status from your student account."],
  ["Can I list my hostel?", "Yes. Create an account as a hostel owner, submit your property details, and wait for admin approval before it appears publicly."],
  ["How can I leave a review?", "Sign in with a verified student account, choose an approved hostel in the review form, and submit one review for that listing."],
];

const ownerImage = "/hostel-owner.png";
const newsletterImage = "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1800&q=85";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#242424]">
      <SiteHeader />
      <main>
        <section id="home" className="mx-auto max-w-7xl px-4 pb-8 pt-5 sm:px-6 lg:px-8 lg:pt-8">
          <div className="relative flex min-h-[590px] flex-col items-center justify-center overflow-hidden rounded-[2rem] bg-[#064E3B] px-5 py-14 text-center shadow-lg sm:px-10 lg:min-h-[640px]">
            <Image
              src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=2200&q=85"
              alt="Sunlit student accommodation with a study desk and comfortable seating"
              fill
              priority
              unoptimized
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#002117]/55 via-[#002117]/65 to-[#002117]/80" />
            <Reveal className="relative z-10 flex w-full max-w-5xl flex-col items-center gap-8">
              <div className="max-w-3xl">
                <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[.18em] text-[#E9DDC8]">
                  Student accommodation, made simpler
                </span>
                <h1 className="mt-6 font-[family-name:var(--font-jakarta)] text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Find Your Perfect Student Home
                </h1>
                <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/85 sm:text-lg">
                  Discover comfortable, affordable and verified hostels near your university.
                </p>
              </div>
              <HomeSearch />
              <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-medium text-white/85">
                <span>✓ Admin-approved listings</span>
                <span>✓ Monthly rents in PKR</span>
                <span>✓ Student booking requests</span>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="why-choose" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <SectionHeading
            eyebrow="A simpler way to settle in"
            title="Why Choose Hostel Finder?"
            description="Making student accommodation simple, safe and stress-free."
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map(([icon, title, description], index) => (
              <Reveal key={title} delay={index * 0.045}>
                <article className="h-full rounded-2xl border border-[#C6C7C2]/50 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                  <span className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl ${index % 2 ? "bg-[#E9DDC8] text-[#064E3B]" : "bg-[#E9F3EC] text-[#064E3B]"}`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" aria-hidden="true">
                      {benefitIcons[icon]}
                    </svg>
                  </span>
                  <h3 className="mt-4 font-[family-name:var(--font-jakarta)] text-lg font-bold text-[#242424]">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#454744]">{description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid items-center gap-7 rounded-[2rem] bg-[#E9DDC8] p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:px-14 lg:py-12">
              <div>
                <p className="text-sm font-bold uppercase tracking-[.15em] text-[#064E3B]">A better place to begin</p>
                <h2 className="mt-3 font-[family-name:var(--font-jakarta)] text-3xl font-bold leading-tight text-[#242424] sm:text-4xl">
                  Find Your Perfect Student Home
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-7 text-[#454744]">
                  Explore verified hostels, compare facilities and discover affordable accommodation near your university.
                </p>
              </div>
              <Link
                href="/explore"
                className="inline-flex w-fit items-center justify-center gap-2 rounded-full bg-[#064E3B] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#0B513D]"
              >
                Explore All Hostels <span aria-hidden="true">→</span>
              </Link>
            </div>
          </Reveal>
        </section>

        <section id="cities" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <SectionHeading
            eyebrow="Across Pakistan"
            title="Find Hostels in Popular Cities"
            description="Browse student accommodation in Pakistan’s university hubs."
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cities.map((city, index) => (
              <Reveal key={city.name} delay={index * 0.04}>
                <Link
                  href={`/explore?city=${encodeURIComponent(city.name)}`}
                  className="group relative block h-64 overflow-hidden rounded-2xl bg-[#064E3B] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-4"
                >
                  <Image src={city.image} alt={city.imageAlt} fill unoptimized sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#002117]/85 via-[#002117]/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5">
                    <div className="text-white">
                      <h3 className="font-[family-name:var(--font-jakarta)] text-2xl font-bold">{city.name}</h3>
                      <p className="mt-1 text-sm text-white/80">{city.detail}</p>
                    </div>
                    <span className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#064E3B]">
                      Explore <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="experiences" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <SectionHeading
            eyebrow="Room to grow"
            title="Student Experiences"
            description="Shared dorm rooms, comfortable beds and study-ready spaces for student life."
          />
          <div className="mt-9 grid gap-4 md:grid-cols-12">
            <div className="flex flex-col gap-4 md:col-span-3">
              {experiences.slice(0, 2).map((photo) => <ExperiencePhoto key={photo.title} photo={photo} />)}
            </div>
            <div className="flex flex-col gap-4 md:col-span-6">
              {experiences.slice(2, 4).map((photo) => <ExperiencePhoto key={photo.title} photo={photo} />)}
            </div>
            <div className="md:col-span-3">
              <ExperiencePhoto photo={experiences[4]} />
            </div>
          </div>
        </section>

        <ReviewSection />

        <section id="list-hostel" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid overflow-hidden rounded-[2rem] bg-[#E9DDC8] lg:grid-cols-[1.2fr_.8fr]">
              <div className="flex flex-col items-start justify-center p-7 sm:p-10 lg:p-14">
                <p className="text-sm font-bold uppercase tracking-[.15em] text-[#064E3B]">For hostel owners</p>
                <h2 className="mt-3 font-[family-name:var(--font-jakarta)] text-3xl font-bold leading-tight text-[#242424] sm:text-4xl">
                  Own a Hostel? Reach More Students!
                </h2>
                <p className="mt-4 max-w-xl leading-7 text-[#454744]">
                  List your hostel and connect with students searching for comfortable accommodation. Every new listing is reviewed before it appears publicly.
                </p>
                <Link href="/signup?role=hostelOwner" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#064E3B] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0B513D]">
                  List Your Hostel <span aria-hidden="true">→</span>
                </Link>
              </div>
              <div className="relative min-h-72 lg:min-h-[390px]">
                <Image src={ownerImage} alt="Modern student hostel building" fill unoptimized sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
              </div>
            </div>
          </Reveal>
        </section>

        <section id="contact" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Reveal>
            <div className="grid gap-8 rounded-[2rem] border border-[#C6C7C2]/60 bg-white p-6 shadow-sm sm:p-9 lg:grid-cols-[1.1fr_.9fr] lg:p-12">
              <div>
                <p className="text-sm font-bold uppercase tracking-[.15em] text-[#064E3B]">We’re here to help</p>
                <h2 className="mt-3 font-[family-name:var(--font-jakarta)] text-3xl font-bold text-[#242424]">Get in Touch</h2>
                <p className="mt-3 max-w-xl leading-7 text-[#454744]">
                  Have a question about a hostel listing or need help finding student accommodation? Contact our support team.
                </p>
                <a href="mailto:support@hostelfinder.pk" className="mt-6 inline-flex rounded-full bg-[#064E3B] px-5 py-3 text-sm font-bold text-white hover:bg-[#0B513D]">
                  Email support
                </a>
              </div>
              <div className="grid gap-3 rounded-2xl bg-[#F1F1EC] p-5 sm:p-7">
                <ContactItem label="Email support" value="support@hostelfinder.pk" href="mailto:support@hostelfinder.pk" />
                <ContactItem label="Student helpline" value="+92 300 456 7890" href="tel:+923004567890" />
                <ContactItem label="Head office" value="Main Boulevard, Gulberg III, Lahore" />
              </div>
            </div>
          </Reveal>
        </section>

        <section id="faq" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <SectionHeading
            eyebrow="Good to know"
            title="Frequently Asked Questions"
            description="Everything students and parents commonly ask before choosing a hostel."
          />
          <div className="mt-8 space-y-3">
            {faqs.map(([question, answer], index) => (
              <Reveal key={question} delay={index * 0.035}>
                <details open={index === 0} className="group rounded-xl border border-[#C6C7C2]/70 bg-white px-5 py-4 shadow-sm">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#242424]">
                    {question}
                    <span className="text-xl text-[#064E3B] transition group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-3 border-t border-[#C6C7C2]/50 pt-3 text-sm leading-6 text-[#454744]">{answer}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-[#064E3B] shadow-lg">
          <Image src={newsletterImage} alt="Welcoming student hostel courtyard" fill unoptimized sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-[#002117]/75" />
          <div className="relative z-10 p-6 sm:p-9 lg:p-12">
            <div className="mx-auto max-w-2xl py-8 text-center text-white">
              <p className="text-sm font-bold uppercase tracking-[.16em] text-[#E9DDC8]">A fresh start is closer</p>
              <h2 className="mt-3 font-[family-name:var(--font-jakarta)] text-3xl font-bold sm:text-4xl">Get Student Housing Updates</h2>
              <p className="mt-3 leading-7 text-white/80">
                Create an account to save places, send booking requests and keep track of your next move.
              </p>
              <Link href="/signup" className="mt-6 inline-flex rounded-full bg-[#E9DDC8] px-6 py-3 text-sm font-bold text-[#064E3B] transition hover:bg-white">
                Create your account
              </Link>
            </div>

            <div className="rounded-2xl bg-white p-5 sm:p-7">
              <div className="grid gap-8 border-b border-[#C6C7C2]/60 pb-7 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <Link href="/" className="font-[family-name:var(--font-jakarta)] text-lg font-bold text-[#242424]">Hostel Finder</Link>
                  <p className="mt-3 max-w-xs text-sm leading-6 text-[#454744]">
                    Discover approved student accommodation across Pakistan.
                  </p>
                </div>
                <FooterLinks title="Quick links" links={[
                  ["Home", "/"],
                  ["Explore Hostels", "/explore"],
                  ["Popular Cities", "/#cities"],
                  ["Student Reviews", "/#reviews"],
                ]} />
                <FooterLinks title="Student resources" links={[
                  ["Why Hostel Finder", "/#why-choose"],
                  ["Student Experiences", "/#experiences"],
                  ["Frequently Asked Questions", "/#faq"],
                  ["My bookings", "/bookings"],
                ]} />
                <FooterLinks title="Hostel owners" links={[
                  ["List Your Hostel", "/signup?role=hostelOwner"],
                  ["Owner sign in", "/login"],
                  ["Contact support", "mailto:support@hostelfinder.pk"],
                ]} />
              </div>
              <div className="flex flex-col items-center justify-between gap-3 pt-5 text-xs text-[#767774] sm:flex-row">
                <p>© {new Date().getFullYear()} Hostel Finder Pakistan. All rights reserved.</p>
                <a href="mailto:support@hostelfinder.pk" className="hover:text-[#064E3B]">Contact support</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-bold uppercase tracking-[.16em] text-[#064E3B]">{eyebrow}</p>
      <h2 className="mt-2 font-[family-name:var(--font-jakarta)] text-3xl font-bold tracking-tight text-[#242424] sm:text-4xl">{title}</h2>
      <p className="mt-3 text-base leading-7 text-[#454744]">{description}</p>
    </div>
  );
}

function ExperiencePhoto({ photo }) {
  return (
    <Reveal className="h-full">
      <figure className={`group relative overflow-hidden rounded-2xl bg-[#E9DDC8] shadow-sm ${photo.className}`}>
        <Image src={photo.image} alt={photo.title} fill unoptimized sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#002117]/85 to-transparent px-4 pb-4 pt-12 text-sm font-semibold text-white">
          {photo.title}
        </figcaption>
      </figure>
    </Reveal>
  );
}

function ContactItem({ label, value, href }) {
  const content = (
    <>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#E9F3EC] text-[#064E3B]" aria-hidden="true">↗</span>
      <span>
        <span className="block text-xs font-semibold uppercase tracking-wide text-[#767774]">{label}</span>
        <span className="mt-1 block text-sm font-semibold text-[#242424]">{value}</span>
      </span>
    </>
  );
  return href ? (
    <a href={href} className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-white">{content}</a>
  ) : (
    <div className="flex items-center gap-3 rounded-xl p-3">{content}</div>
  );
}

function FooterLinks({ title, links }) {
  return (
    <div className="flex flex-col items-start gap-2.5">
      <h3 className="text-sm font-bold text-[#242424]">{title}</h3>
      {links.map(([label, href]) => (
        href.startsWith("mailto:") ? (
          <a key={label} href={href} className="text-sm text-[#454744] transition hover:text-[#064E3B]">{label}</a>
        ) : (
          <Link key={label} href={href} className="text-sm text-[#454744] transition hover:text-[#064E3B]">{label}</Link>
        )
      ))}
    </div>
  );
}
