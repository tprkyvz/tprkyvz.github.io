'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export default function Footer() {
    const pathname = usePathname().replace(/\/$/, '') || '/';
    const location = pathname.startsWith('/blog/') ? 'TBlogs / Makale' : pathname.startsWith('/blog') ? 'TBlogs'
        : pathname.startsWith('/deneyler/xor') ? 'Deneyler / XOR' : pathname.startsWith('/deneyler') ? 'Deneyler'
        : pathname.startsWith('/hakkimda') ? 'Hakkımda' : pathname.startsWith('/cv') ? 'Özgeçmiş'
        : pathname.startsWith('/contact') ? 'İletişim' : pathname.startsWith('/kitaplar/') ? 'Kitaplar / Yazı' : pathname.startsWith('/kitaplar') ? 'Kitaplar'
        : pathname.startsWith('/muhayyer-yazilar/') ? 'Muhayyer / Yazı' : pathname.startsWith('/muhayyer-yazilar') ? 'Muhayyer Yazılar'
        : pathname === '/' ? 'Ana sayfa' : '';
    return <footer className="tn-footer"><span className="tn-footer-name">Toprak Yavuz</span><span className="tn-footer-topics">ağlar · linux · güvenlik</span><div className="footer-links"><Link href="/contact">İletişim</Link><span>{location}</span></div></footer>;
}
