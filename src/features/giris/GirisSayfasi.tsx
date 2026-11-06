/**
 * Giriş: yetişkin ve yarışma girişlerinin dağıtım sayfası.
 * Öğretmen girişi, yönetim paneli ve canlı yarışma (öğrenci PIN ile katılır,
 * öğretmen oyun kurar). Satır deseni Profil sayfasıyla aynıdır.
 */
import { IkonCanli, IkonSagOk, IkonSinif, IkonYonetim } from '../../app/Ikonlar';
import '../profil/profil.css';

const SATIRLAR = [
  {
    href: '#/canli',
    etiket: 'Canlı yarışmaya katıl',
    alt: 'Öğretmenin verdiği 6 haneli PIN ile katıl',
    Ikon: IkonCanli,
  },
  {
    href: '#/ogretmen',
    etiket: 'Öğretmen girişi',
    alt: 'Sınıf oluştur, tahtada ders işle',
    Ikon: IkonSinif,
  },
  {
    href: '#/canli/kur',
    etiket: 'Canlı yarışma kur',
    alt: 'Öğretmen: sınıfa bir yarışma başlat',
    Ikon: IkonCanli,
  },
  {
    href: '#/panel',
    etiket: 'Yönetim paneli',
    alt: 'İçerik yönetimi (yönetici)',
    Ikon: IkonYonetim,
  },
] as const;

export function GirisSayfasi() {
  return (
    <div className="profil">
      <header>
        <h1 className="profil__baslik">Giriş</h1>
        <p className="profil__not">Yarışmaya katıl ya da öğretmen ve yönetici olarak giriş yap.</p>
      </header>

      <nav aria-label="Giriş seçenekleri">
        <ul className="profil__liste">
          {SATIRLAR.map(({ href, etiket, alt, Ikon }) => (
            <li key={href}>
              <a className="profil__satir" href={href}>
                <span className="profil__simge" aria-hidden="true">
                  <Ikon boyut={22} />
                </span>
                <span className="profil__metin">
                  <span className="profil__etiket">{etiket}</span>
                  <span className="profil__alt">{alt}</span>
                </span>
                <IkonSagOk boyut={18} className="profil__ok" />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
