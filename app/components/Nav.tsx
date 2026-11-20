'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navigation = [
    { href: '/', label: 'Ana sayfa' }, { href: '/blog', label: 'TBlogs' },
    { href: '/muhayyer-yazilar', label: 'Muhayyer Yazılar' },
    { href: '/kitaplar', label: 'Kitaplar' }, { href: '/deneyler', label: 'Deneyler' }, { href: '/hakkimda', label: 'Hakkımda' },
];

export default function Nav() {
    const pathname = usePathname();
    // The menu is open only for the path it was opened on, so navigating closes it.
    const [openPath, setOpenPath] = useState<string | null>(null);
    const open = openPath === pathname;
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            setOpenPath(null);
            buttonRef.current?.focus();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    return <nav className="tn-nav" aria-label="Ana gezinme">
        <button ref={buttonRef} type="button" className="tn-menu-btn" aria-expanded={open} aria-controls="tn-nav-list"
            onClick={() => setOpenPath(open ? null : pathname)}>
            <span className="tn-menu-icon" aria-hidden="true" /><span className="tn-menu-label">Menü</span>
        </button>
        <ul id="tn-nav-list" className="tn-nav-list" data-open={open}>{navigation.map(({ href, label }) => {
            const active = href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
            return <li key={href}><Link href={href} aria-current={active ? 'page' : undefined} onClick={() => setOpenPath(null)}>
                <span className="nav-node" aria-hidden="true" />{label}
            </Link></li>;
        })}</ul>
    </nav>;
}
