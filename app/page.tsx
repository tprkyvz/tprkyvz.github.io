import Link from 'next/link';
import { getSortedPostsData } from '@/lib/posts';
import XorPreview from './components/XorPreview';
import ShellPrompt from './components/ShellPrompt';
import AsciiGalaxy from './components/AsciiGalaxy';

const countLabel = (count: number, noun: string) => count > 0 ? `${count} ${noun}` : 'henüz yazı yok';

export default function Home() {
    const blog = getSortedPostsData('blog');
    const books = getSortedPostsData('books');
    const muhayyer = getSortedPostsData('muhayyer');
    const cells = [
        { href: '/muhayyer-yazilar/', path: '~/muhayyer-yazilar/', title: 'Muhayyer Yazılar', subtitle: 'Aklıma gelenler', meta: countLabel(muhayyer.length, 'yazı'), area: 'muhayyer' },
        { href: '/kitaplar/', path: '~/kitaplar/', title: 'Kitaplar', subtitle: 'Okuduklarım üzerine', meta: countLabel(books.length, 'kitap yazısı'), area: 'kitaplar' },
    ];
    return <>
        <figure className="tn-quote">
            <blockquote><p>Bir yerin cennet olması için önce onu kaybetmen gerekir.</p></blockquote>
        </figure>

        <section className="tn-hero" aria-label="Karşılama">
            <div className="tn-hero-copy">
                <ShellPrompt command="whoami" session />
                <h1>Selam, ben Toprak.</h1>
                <p>Siber güvenlik, ağlar ve Linux.<br />Notlarım ve deneylerim burada.</p>
                <div className="tn-hero-actions">
                    <Link className="tn-btn" href="/blog/">TBlogs&apos;u oku</Link>
                    <Link className="tn-btn-ghost" href="/deneyler/">Deneyler →</Link>
                </div>
            </div>
            <div className="tn-hero-art"><AsciiGalaxy className="tn-hero-falcon" /></div>
        </section>

        <section className="tn-sections" aria-label="Site bölümleri">
            <div className="tn-directory-command"><ShellPrompt command="tree" args="-L 1 ~/" /><span className="tn-directory-note">gezinti</span></div>
            <div className="tn-bento">
                <div className="tn-cell tn-cell-blog">
                    <span className="tn-cell-path">~/tblogs/</span>
                    <h2 className="tn-cell-title"><Link className="tn-cell-link" href="/blog/">TBlogs</Link></h2>
                    <p className="tn-cell-sub">Teknik blog yazıları</p>
                    {blog.length > 0 && <ul className="tn-cell-posts" aria-label="Son yazılar">{blog.slice(0, 3).map(post =>
                        <li key={post.id}><Link href={`/blog/${post.id}/`}><span>{post.title}</span><time dateTime={post.date}>{post.date}</time></Link></li>)}
                    </ul>}
                    <span className="tn-cell-meta">{countLabel(blog.length, 'yazı')}</span>
                    <b className="tn-cell-arrow" aria-hidden="true">↗</b>
                </div>
                {cells.map(({ href, path, title, subtitle, meta, area }) =>
                    <Link className={`tn-cell tn-cell-${area}`} href={href} key={href}>
                        <span className="tn-cell-path">{path}</span>
                        <h2 className="tn-cell-title">{title}</h2>
                        <p className="tn-cell-sub">{subtitle}</p>
                        <span className="tn-cell-meta">{meta}</span>
                        <b className="tn-cell-arrow" aria-hidden="true">↗</b>
                    </Link>)}
                <XorPreview />
                <Link className="tn-cell tn-cell-about" href="/hakkimda/">
                    <span className="tn-cell-path">~/hakkimda/</span>
                    <h2 className="tn-cell-title">Hakkımda</h2>
                    <p className="tn-cell-sub">Kısaca ben</p>
                    <b className="tn-cell-arrow" aria-hidden="true">↗</b>
                </Link>
            </div>
            <div className="tn-tree-summary" aria-hidden="true">5 directories</div>
        </section>
    </>;
}
