import Script from "next/script";

/**
 * Google's standard container loader. The `gtm.js` event it pushes is what
 * fires the container's GA4 tag; without it, no page views are recorded.
 */
export function GoogleTagManager({ id }: { id: string }) {
    return (
        <Script id="google-tag-manager" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');`}
        </Script>
    );
}
