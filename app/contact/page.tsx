import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'İletişim',
    description: 'Benimle iletişime geçin.',
};

export default function Contact() {
    return (
        <div className="contact-container">
            <span className="tn-eyebrow">İLETİŞİM</span>
            <h1>İletişim</h1>
            <p className="tn-lead">
                Projeleriniz, sorularınız veya sadece merhaba demek için bana ulaşabilirsiniz.
            </p>

            <div className="tn-stack">
                <section>
                    <h2>Bana Ulaşın</h2>
                    <ul className="tn-list">
                        <li>
                            <strong>E-posta:</strong> <a href="mailto:toprakyavuz0309@gmail.com">toprakyavuz0309@gmail.com</a>
                        </li>
                        <li>
                            <strong>Instagram:</strong> <a href="https://instagram.com/tprkyvz" target="_blank" rel="noopener noreferrer">@tprkyvz</a>
                        </li>
                        <li>
                            <strong>LinkedIn:</strong> <a href="https://www.linkedin.com/in/toprak-yavuz-b15b60247/" target="_blank" rel="noopener noreferrer">Toprak Yavuz</a>
                        </li>
                        <li>
                            <strong>GitHub:</strong> <a href="https://github.com/tprkyvz" target="_blank" rel="noopener noreferrer">@tprkyvz</a>
                        </li>
                    </ul>
                </section>

                <section>
                    <h2>Mesaj Gönder</h2>
                    <form className="tn-form" action="https://formspree.io/f/xrbnkbpd" method="POST">
                        <div>
                            <label htmlFor="name">İsim</label>
                            <input type="text" id="name" name="name" required />
                        </div>
                        <div>
                            <label htmlFor="email">E-posta</label>
                            <input type="email" id="email" name="email" required />
                        </div>
                        <div>
                            <label htmlFor="message">Mesaj</label>
                            <textarea id="message" name="message" rows={5} required></textarea>
                        </div>
                        <button type="submit">Gönder</button>
                    </form>
                </section>
            </div>
        </div>
    );
}
