import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Özgeçmiş',
    description: 'Kişisel CV ve yetenekler.',
};

export default function CV() {
    return (
        <div className="cv-container">
            <span className="tn-eyebrow">ÖZGEÇMİŞ</span>
            <div className="cv-head">
                <h1>Özgeçmiş</h1>
                <a className="tn-btn" href="/cv.pdf" download>
                    PDF İndir
                </a>
            </div>

            <div className="cv-grid">
                {/* Sol Kolon: İletişim & Yetenekler */}
                <aside className="cv-sidebar">
                    <section className="cv-block">
                        <h3>İletişim</h3>
                        <ul className="tn-list">
                            <li>📧 toprakyavuz0309@gmail.com</li>
                            <li>🌍 toprakyavuz.xyz</li>
                        </ul>
                    </section>

                    <section>
                        <h3>Yetenekler</h3>
                        <div className="cv-skills">
                            {['LDAP', 'Router, Switch Konfigürasyonu', 'Cryptography', 'Reverse Engineering', 'C, Ruby, Python, Java Programlama', 'Git', 'SQL', 'GNU/Linux'].map(skill => (
                                <span key={skill} className="cv-skill">{skill}</span>
                            ))}
                        </div>
                    </section>
                </aside>

                {/* Sağ Kolon: Deneyim & Eğitim */}
                <div className="cv-main">
                    <section className="cv-block">
                        <h2>Deneyim</h2>

                        <div className="experience-item">
                            <h3>Siber Güvenlik Stajyeri</h3>
                            <p className="cv-meta">TRSiber | 07/2025 - 08/2025</p>
                            <p>
                                20 iş günü boyunca Active Directory kullanıcı, grup ve bilgisayar hesaplarının yönetimi konusunda deneyim edindim. Grup ilkeleri (GPO) ile erişim, güvenlik ve yapılandırma politikalarını başarıyla uyguladım.
                            </p>
                        </div>
                    </section>

                    <section>
                        <h2>Eğitim</h2>

                        <div className="education-item">
                            <h3>Bilgisayar Mühendisliği</h3>
                            <p className="cv-meta">Ondokuz Mayıs Üniversitesi | 2022 - 2024</p>
                            <p className="cv-meta">Süleyman Demirel Üniversitesi | 2024 - Devam ediyor</p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
