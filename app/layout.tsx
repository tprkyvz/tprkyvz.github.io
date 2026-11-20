import './globals.css';
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import Header from './components/Header';
import Footer from './components/Footer';

// Self-hosted at build time; latin-ext covers Turkish characters (ş, ğ, ı, İ).
const sans = Inter({ subsets: ['latin', 'latin-ext'], weight: ['300', '400', '500', '600'], display: 'swap', variable: '--font-sans' });
const mono = JetBrains_Mono({ subsets: ['latin', 'latin-ext'], weight: ['400', '500'], display: 'swap', variable: '--font-mono' });

export const metadata: Metadata = {
    metadataBase: new URL('https://toprakyavuz.xyz'),
    title: { default: 'Toprak Yavuz', template: '%s · Toprak Yavuz' },
    description: 'Toprak Yavuz — siber güvenlik, ağlar ve Linux üzerine notlar ve etkileşimli deneyler.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return <html lang="tr" className={`${sans.variable} ${mono.variable}`}><body>
        <a className="skip-link" href="#icerik">İçeriğe geç</a>
        <div id="toprak-network"><div className="tn-site">
            <Header /><main id="icerik">{children}</main><Footer />
        </div></div>
    </body></html>;
}
