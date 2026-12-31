"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";

const CONSENT_KEY = "cookie-consent";
const GA_ID = "G-SHBQEPTLNT";
const ADSENSE_SRC =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6722789074992707";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [animated, setAnimated] = useState(false);
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(CONSENT_KEY);
    if (!stored) {
      const timer = setTimeout(() => {
        setVisible(true);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => setAnimated(true));
        });
      }, 2000);
      return () => clearTimeout(timer);
    } else if (stored === "accepted") {
      // Consent can only be read in the browser, after the first render
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setConsented(true);
    }
  }, []);

  function handleAccept() {
    localStorage.setItem(CONSENT_KEY, "accepted");
    setConsented(true);
    setAnimated(false);
    setTimeout(() => setVisible(false), 300);
  }

  function handleDecline() {
    localStorage.setItem(CONSENT_KEY, "declined");
    setAnimated(false);
    setTimeout(() => setVisible(false), 300);
  }

  return (
    <>
      {consented && (
        <>
          <Script
            strategy="afterInteractive"
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}');
            `}
          </Script>
          <Script
            strategy="afterInteractive"
            src={ADSENSE_SRC}
            crossOrigin="anonymous"
          />
        </>
      )}

      {visible && (
        <div
          className={`ic-cookies ${animated ? "" : "translate-y-4 opacity-0"}`}
        >
          <p className="ic-small ic-soft">
            We use cookies for analytics and advertising. By choosing Accept you
            agree to them. Details are in our{" "}
            <Link href="/privacy" className="ic-link">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={handleDecline}
              className="ic-btn ic-btn-sm"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={handleAccept}
              className="ic-btn ic-btn-sm ic-btn-primary"
            >
              Accept
            </button>
          </div>
        </div>
      )}
    </>
  );
}
