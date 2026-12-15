import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Özgeçmiş',
    description: 'Kişisel CV ve yetenekler.',
};

const skills = [
    'Python, C, Java, Ruby',
    'LLM Agent\'ları, LangGraph, LangChain',
    'RAG, Ollama, ChromaDB',
    'PyTorch',
    'Active Directory & GPO',
    'MITRE ATT&CK',
    'Burp Suite, Metasploit',
    'Cryptography',
    'Router, Switch Konfigürasyonu',
    'TCP/IP',
    'GNU/Linux',
    'Docker',
    'Git',
    'SQLite',
    'Arduino / ESP8266',
];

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
                {/* Sol Kolon: İletişim, Yetenekler, Sertifikalar */}
                <aside className="cv-sidebar">
                    <section className="cv-block">
                        <h3>İletişim</h3>
                        <ul className="tn-list">
                            <li>toprakyavuz0309@gmail.com</li>
                            <li>toprakyavuz.xyz</li>
                            <li><a href="https://github.com/tprkyvz">github.com/tprkyvz</a></li>
                            <li><a href="https://www.linkedin.com/in/toprak-yavuz-b15b60247/">LinkedIn</a></li>
                        </ul>
                    </section>

                    <section className="cv-block">
                        <h3>Yetenekler</h3>
                        <div className="cv-skills">
                            {skills.map(skill => (
                                <span key={skill} className="cv-skill">{skill}</span>
                            ))}
                        </div>
                    </section>

                    <section className="cv-block">
                        <h3>Sertifikalar</h3>
                        <ul className="tn-list">
                            <li>Network Technician Career Path — Cisco</li>
                            <li>CCNA: Introduction to Networks — Cisco</li>
                            <li>Introduction to Cybersecurity — Cisco</li>
                            <li>Sayısal Kriptografi ve TersKod Mühendisliğine Giriş — Mustafa Akgül Özgür Yazılım Kampı</li>
                        </ul>
                    </section>

                    <section>
                        <h3>Dil</h3>
                        <ul className="tn-list">
                            <li>İngilizce (B2)</li>
                        </ul>
                    </section>
                </aside>

                {/* Sağ Kolon: Deneyim, Projeler, Eğitim */}
                <div className="cv-main">
                    <section className="cv-block">
                        <h2>Deneyim</h2>

                        <div className="experience-item">
                            <h3>Sistem ve Ağ Stajyeri</h3>
                            <p className="cv-meta">Isparta Belediyesi, Bilgi İşlem Müdürlüğü | 07/2026 - 08/2026</p>
                            <p>
                                VirtualBox üzerinde Domain Controller kurarak bir Active Directory ortamı oluşturdum; çeşitli GPO&apos;lar tanımlayıp ortamı test ettim.
                            </p>
                            <p>
                                Kurumsal ağdaki sunucu, switch, router, yazıcı ve kameraların yapılandırılması ve arızalarının giderilmesi süreçlerinde yer aldım.
                            </p>
                        </div>

                        <div className="experience-item">
                            <h3>Siber Güvenlik Stajyeri</h3>
                            <p className="cv-meta">TRSiber | 07/2025 - 08/2025</p>
                            <p>
                                Active Directory üzerinde kullanıcı, grup ve bilgisayar hesaplarının yönetimini gerçekleştirdim.
                            </p>
                            <p>
                                Grup İlkeleri (GPO) ile erişim, güvenlik ve sistem yapılandırma politikalarını uyguladım.
                            </p>
                        </div>
                    </section>

                    <section className="cv-block">
                        <h2>Projeler</h2>

                        <div className="experience-item">
                            <h3>Agentic SOC</h3>
                            <p className="cv-meta">
                                Bitirme projesi | 2026 - Devam ediyor | <a href="https://github.com/tprkyvz/agentic-soc">GitHub</a>
                            </p>
                            <p>
                                Çok ajanlı, LLM destekli bir Güvenlik Operasyon Merkezi (SOC) prototipi. Triage, Analyst, Knowledge-Base ve Mitigation ajanları LangGraph ile orkestre ediliyor; sistem şüpheli log olaylarını MITRE ATT&amp;CK tekniklerine eşleyip somut önlem önerileri üretiyor.
                            </p>
                            <p>
                                ChromaDB üzerinde benzer geçmiş vakaları bulan ve yeni vakaları otomatik öğrenen bir RAG bilgi tabanı, gereksiz LLM çağrılarını azaltan kural tabanlı triage ve SSH brute-force, SQL injection, XSS senaryoları için Docker tabanlı bir saldırı laboratuvarı içeriyor. Tamamen yerelde, Ollama ile çalışıyor.
                            </p>
                        </div>

                        <div className="experience-item">
                            <h3>Gelir Kiosk – Sıra Yönetim Sistemi</h3>
                            <p className="cv-meta">Isparta Belediyesi Gelir Dairesi | 2026 | Aktif olarak kullanılıyor</p>
                            <p>
                                Kiosk&apos;tan sıra numarası alma, vezne ekranları, bekleme salonu ekranı ve aylık rapor sayfasından oluşan uçtan uca bir sıra yönetim sistemi geliştirdim.
                            </p>
                            <p>
                                Sunucuyu yalnızca Python standart kütüphanesi ve SQLite ile yazdım; termal bilet yazıcısı ve ESP8266 tabanlı vezne LED panelleriyle entegrasyon sağladım, sistemi Docker Compose ile paketledim.
                            </p>
                        </div>
                    </section>

                    <section>
                        <h2>Eğitim</h2>

                        <div className="education-item">
                            <h3>Bilgisayar Mühendisliği</h3>
                            <p className="cv-meta">Süleyman Demirel Üniversitesi | 2024 - 01/2027</p>
                            <p className="cv-meta">Ondokuz Mayıs Üniversitesi | 2022 - 2024 (yatay geçiş öncesi)</p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
