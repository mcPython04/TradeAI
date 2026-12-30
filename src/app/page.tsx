import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import FeatureTabs, { type Feature } from "@/components/feature-tabs";
import calendarShot from "../../public/demo/calendar.jpg";
import dashboardShot from "../../public/demo/dashboard.jpg";
import tradeDetailShot from "../../public/demo/trade-detail.jpg";
import tradesShot from "../../public/demo/trades.jpg";

const FEATURES: Feature[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    title: "Your results at a glance.",
    text: "See how you are doing the moment you sign in, with the numbers that matter to you up top.",
    bullets: [
      "Choose 3 to 5 stat cards to show",
      "Total P&L, win rate, profit factor and more",
      "Narrow the stats to any date range",
    ],
    image: dashboardShot,
    alt: "Dashboard with four stat cards above a month of color-coded trading days",
  },
  {
    id: "calendar",
    label: "Calendar",
    title: "Spot your good and bad days.",
    text: "A month of trading in one view, green where you made money and red where you lost it.",
    bullets: [
      "Daily P&L, trade count and win rate",
      "Weekly and monthly totals",
      "Click a day to see the trades behind it",
    ],
    image: calendarShot,
    alt: "A day opened from the calendar, listing its two winning trades",
  },
  {
    id: "log",
    label: "Trade Log",
    title: "Every trade in one list.",
    text: "Record what you traded and what you actually made, then come back to it whenever you like.",
    bullets: [
      "Ticker, side, size, prices and dates",
      "Enter the P&L you really made",
      "Filter by date, then view, edit or delete",
    ],
    image: tradesShot,
    alt: "Table of logged trades with profits in green and losses in red",
  },
  {
    id: "detail",
    label: "Trade Detail",
    title: "Remember why you took it.",
    text: "Keep the reasoning next to the result, so the next review starts with what you saw at the time.",
    bullets: [
      "Write notes on any trade",
      "Attach a chart screenshot by drag, drop or paste",
      "Read it all on one page",
    ],
    image: tradeDetailShot,
    alt: "Trade detail with profit, prices, written notes and a chart screenshot",
  },
];

function SignUpActions() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Link href="/sign-up" className="btn btn-primary">
        Get started
      </Link>
      <Link href="/sign-in" className="btn">
        Sign in
      </Link>
    </div>
  );
}

export default async function Home() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <div className="flex flex-col gap-14 pb-8">
      <section className="flex flex-col items-center gap-4 pt-12 text-center sm:pt-20">
        <h1 className="max-w-2xl font-serif text-4xl font-bold sm:text-5xl">
          Know how you really trade
        </h1>
        <p className="max-w-xl text-lg text-muted">
          Trade Journal keeps every trade, its result and your notes in one
          place, so you can see what is working and what is not.
        </p>
        <SignUpActions />
      </section>

      <section className="flex flex-col gap-8 pt-8 sm:pt-16">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">
            Four views. <span className="text-accent">One journal.</span>
          </h2>
          <p className="text-muted">
            Log a trade once and review it from every angle.
          </p>
        </div>
        <FeatureTabs features={FEATURES} />
      </section>

      <section className="card flex flex-col items-center gap-4 p-8 text-center">
        <h2 className="font-serif text-2xl font-semibold">
          Start your journal
        </h2>
        <p className="text-muted">Your trades are visible only to you.</p>
        <SignUpActions />
      </section>
    </div>
  );
}
