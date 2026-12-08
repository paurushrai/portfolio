import "../../global.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import LocalFont from "next/font/local";
import Script from "next/script";
import { notFound } from "next/navigation";
import { MainPageTransition } from "../components/main-page-transition";
import { Navigation } from "../components/nav";
import { LanguageProvider } from "../i18n/LanguageContext";
import { LOCALES, DEFAULT_LOCALE, SITE_URL, isLocale, localizedPath } from "../i18n/config";

const BASE_URL = SITE_URL;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata(
  props: {
    params: Promise<{ locale: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
  const locale = isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const languages: Record<string, string> = { "x-default": BASE_URL };
  for (const l of LOCALES) {
    languages[l] = `${BASE_URL}${localizedPath("/", l)}`;
  }
  const canonical = `${BASE_URL}${localizedPath("/", locale)}`;

  return {
    metadataBase: new URL(
      process.env.NODE_ENV === "development" ? "http://localhost:3000" : BASE_URL,
    ),
    title: {
      default:
        "Paurush Rai | Senior Software Engineer | Full Stack & Frontend Expert",
      template: "%s | Paurush Rai",
    },
    description:
      "Senior Software Engineer & Frontend-Focused Full-Stack Developer with 5+ years building enterprise SaaS, AI-integrated platforms, and developer tools. Open to new roles.",
    keywords: [
      "Senior Software Engineer",
      "Senior Frontend Engineer",
      "Full-Stack Developer",
      "Frontend-Focused Full Stack Developer",
      "Frontend Expert",
      "Expert Frontend Engineer",
      "Senior Full-Stack Engineer",
      "Hire Senior Software Engineer",
      "Hire Senior Frontend Engineer",
      "Hire Full-Stack Developer",
      "Senior Frontend Developer",
      "React Developer",
      "Next.js Developer",
      "React Native Developer",
      "TypeScript Engineer",
      "Node.js Developer",
      "AI Integration Engineer",
      "Enterprise Web Development",
      "Developer Tools Engineer",
      "Paurush Rai",
    ],
    alternates: { canonical, languages },
    openGraph: {
      title:
        "Paurush Rai | Senior Software Engineer | Full Stack & Frontend Expert",
      description:
        "Senior Software Engineer & Frontend-Focused Full-Stack Developer specializing in full-stack web platforms, modern frontend architecture, AI integration, and developer tools.",
      url: canonical,
      siteName: "paurushrai.in",
      locale,
      type: "website",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    twitter: {
      title:
        "Paurush Rai | Senior Software Engineer | Full Stack & Frontend Expert",
      description:
        "Senior Software Engineer & Frontend-Focused Full-Stack Developer specializing in full-stack web platforms, modern frontend architecture, AI integration, and developer tools.",
      card: "summary_large_image",
    },
    icons: {
      shortcut: "/favicon.ico",
      icon: "/favicon.ico",
      apple: "/apple-touch-icon.png",
    },
  };
}

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const calSans = LocalFont({
  src: "../../public/fonts/CalSans-SemiBold.ttf",
  variable: "--font-calsans",
  display: "swap",
});

export default async function LocaleLayout(
  props: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
  }
) {
  const params = await props.params;

  const {
    children
  } = props;

  if (!isLocale(params.locale)) notFound();
  const locale = params.locale;

  return (
    <html lang={locale} className={[inter.variable, calSans.variable].join(" ")}>
      {process.env.GTM_ID && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${process.env.GTM_ID}');`}
        </Script>
      )}
      {process.env.UMAMI_WEBSITE_ID && (
        <Script
          defer
          src="/um/script.js"
          data-website-id={process.env.UMAMI_WEBSITE_ID}
          data-host-url="/um"
          strategy="lazyOnload"
        />
      )}
      <Script id="clarity-analytics" strategy="afterInteractive">
        {`(function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "wk5kqembjf");`}
      </Script>
      <body className="bg-black">
        {process.env.GTM_ID && (
          <noscript>
            <iframe
              title="Google Tag Manager"
              src={`https://www.googletagmanager.com/ns.html?id=${process.env.GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        {/* JSON-LD structured data, serialized from trusted app constants (no user input). */}
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD from trusted app constants, no user input
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Paurush Rai",
              url: BASE_URL,
              jobTitle:
                "Senior Software Engineer | Full Stack & Frontend Expert",
              description:
                "Senior Software Engineer & Frontend-Focused Full-Stack Developer specializing in modern frontend architecture, AI integration, enterprise SaaS platforms, and developer productivity tools.",
              image: `${BASE_URL}/og.png`,
              sameAs: [
                "https://github.com/paurushrai",
                "https://linkedin.com/in/paurushrai",
                "https://discord.com/users/paurushrai",
              ],
              knowsAbout: [
                "Full-Stack Development",
                "Frontend Architecture",
                "Frontend-Focused Full-Stack Engineering",
                "Senior Frontend Engineering",
                "Product Engineering",
                "AI Integration",
                "React",
                "Next.js",
                "React Native",
                "TypeScript",
                "Node.js",
                "Enterprise SaaS",
                "LMS & LTI Integrations",
                "Developer Tooling",
                "Web Performance Optimization",
              ],
              hasOccupation: {
                "@type": "Occupation",
                name: "Senior Software Engineer & Full-Stack Developer",
                occupationLocation: {
                  "@type": "Country",
                  name: "India",
                },
                skills:
                  "React, Next.js, TypeScript, Node.js, AI Integration, Full-Stack Development, Frontend Architecture",
              },
            }),
          }}
        />
        {/* JSON-LD structured data, serialized from trusted app constants (no user input). */}
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD from trusted app constants, no user input
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Paurush Rai",
              url: BASE_URL,
            }),
          }}
        />
        {/* JSON-LD structured data, serialized from trusted app constants (no user input). */}
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD from trusted app constants, no user input
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Paurush Rai",
              url: BASE_URL,
              logo: `${BASE_URL}/og.png`,
              founder: {
                "@type": "Person",
                name: "Paurush Rai",
                url: BASE_URL,
              },
              sameAs: [
                "https://github.com/paurushrai",
                "https://linkedin.com/in/paurushrai",
                "https://discord.com/users/paurushrai",
              ],
            }),
          }}
        />
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <LanguageProvider locale={locale}>
          <MainPageTransition>
            {/* Outside the page templates so it stays put while pages transition. */}
            <Navigation />
            <div id="main-content">{children}</div>
          </MainPageTransition>
        </LanguageProvider>
      </body>
    </html>
  );
}
