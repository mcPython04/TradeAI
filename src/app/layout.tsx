import type { Metadata } from "next";
import { Source_Sans_3, Source_Serif_4 } from "next/font/google";
import { ClerkProvider, Show, SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import NavLink from "@/components/nav-link";
import "./globals.css";

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
});

// Keeps Clerk's sign-in, sign-up and user menu in step with globals.css.
const clerkAppearance = {
  variables: {
    colorPrimary: "#6b3a5b",
    colorPrimaryForeground: "#ffffff",
    colorForeground: "#2b2620",
    colorMutedForeground: "#675e52",
    colorBackground: "#fffdf9",
    colorInput: "#fffdf9",
    colorInputForeground: "#2b2620",
    colorDanger: "#ae302a",
    colorSuccess: "#216a39",
    borderRadius: "10px",
    fontFamily: "var(--font-source-sans)",
  },
};

export const metadata: Metadata = {
  title: "Trade Journal",
  description: "Log trades and track your P&L.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={clerkAppearance}
      signInFallbackRedirectUrl="/dashboard"
      signUpFallbackRedirectUrl="/dashboard"
    >
      <html
        lang="en"
        className={`${sourceSans.variable} ${sourceSerif.variable} h-full antialiased`}
      >
        <body className="flex min-h-full flex-col">
          <header className="border-b bg-surface">
            <div className="mx-auto flex max-w-[1056px] flex-wrap items-center justify-between gap-x-4 px-4 py-2">
              <Link href="/" className="font-serif text-lg font-bold">
                Trade Journal
              </Link>
              <nav className="flex min-h-11 items-center gap-6 text-sm">
                <Show when="signed-in">
                  <NavLink href="/dashboard">Dashboard</NavLink>
                  <NavLink href="/trades">Trades</NavLink>
                  <NavLink href="/trades/new">Add Trade</NavLink>
                  <UserButton />
                </Show>
                <Show when="signed-out">
                  <SignInButton mode="modal">
                    <button type="button" className="btn">
                      Sign in
                    </button>
                  </SignInButton>
                </Show>
              </nav>
            </div>
          </header>
          <main className="mx-auto w-full max-w-[1056px] flex-1 px-4 py-7">
            {children}
          </main>
        </body>
      </html>
    </ClerkProvider>
  );
}
