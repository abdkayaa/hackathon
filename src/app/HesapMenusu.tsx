/**
 * Üst çubuktaki avatar: giriş yapılmışsa hesap menüsünü açar.
 *
 * Neden: öğretmen/yönetici girişinden sonra panele dönmek için Ayarlar →
 * "Yetişkinler için" bölümüne inmek gerekiyordu. Avatar artık profil fotoğrafı
 * gibi davranır; menüden panele, profile ve çıkışa tek yerden erişilir.
 *
 * Giriş yoksa bu bileşen kullanılmaz; üst çubuk eskisi gibi avatarı doğrudan
 * `#/profil` bağlantısı yapar (çocuk deneyimi değişmez).
 *
 * Erişilebilirlik: `aria-haspopup="menu"` + `aria-expanded`, Esc kapatır ve
 * odağı düğmeye döndürür, dışarı tıklama kapatır, açılışta ilk öğe odaklanır,
 * her öğe en az 44px.
 */
import { useEffect, useRef, useState } from 'react';
import { Avatar, IkonSagOk } from './Ikonlar';
import type { OturumKullanicisi } from '../lib/oturum';

interface HesapMenusuOzellikleri {
  kullanici: OturumKullanicisi;
  avatarId: string;
  onCikis: () => void;
}

const ROL_ADI: Record<string, string> = {
  admin: 'Yönetici',
  ogretmen: 'Öğretmen',
};

export function HesapMenusu({ kullanici, avatarId, onCikis }: HesapMenusuOzellikleri) {
  const [acik, setAcik] = useState(false);
  const dugme = useRef<HTMLButtonElement>(null);
  const kutu = useRef<HTMLDivElement>(null);
  const yonetici = kullanici.rol === 'admin';

  useEffect(() => {
    if (!acik) return;

    // Menü açılınca ilk öğe odaklanır (klavye kullanıcısı menüye girer).
    kutu.current?.querySelector<HTMLElement>('[role="menu"] [role="menuitem"]')?.focus();

    const disari = (olay: PointerEvent) => {
      const hedef = olay.target as Node | null;
      if (!hedef) return;
      if (kutu.current?.contains(hedef) || dugme.current?.contains(hedef)) return;
      setAcik(false);
    };
    const klavye = (olay: KeyboardEvent) => {
      if (olay.key !== 'Escape') return;
      setAcik(false);
      dugme.current?.focus();
    };

    document.addEventListener('pointerdown', disari);
    document.addEventListener('keydown', klavye);
    return () => {
      document.removeEventListener('pointerdown', disari);
      document.removeEventListener('keydown', klavye);
    };
  }, [acik]);

  return (
    <div className="hesap">
      <button
        ref={dugme}
        type="button"
        className="gosterge gosterge--profil hesap__dugme"
        aria-haspopup="menu"
        aria-expanded={acik}
        aria-controls={acik ? 'hesap-menusu' : undefined}
        title={
          yonetici ? 'Hesap menüsü — içerik yönetimine git' : 'Hesap menüsü — öğretmen paneline git'
        }
        onClick={() => setAcik((onceki) => !onceki)}
      >
        <Avatar id={avatarId} boyut={34} />
        <span className="sr-only">Hesap menüsü: {kullanici.ad}</span>
        <IkonSagOk
          boyut={16}
          className={`gosterge__ok hesap__ok${acik ? ' hesap__ok--acik' : ''}`}
        />
      </button>

      {acik && (
        <div ref={kutu} className="hesap__kutu">
          <p className="hesap__kimlik">
            <strong>{kullanici.ad}</strong>
            <span>{ROL_ADI[kullanici.rol] ?? kullanici.rol}</span>
          </p>
          <div id="hesap-menusu" role="menu" aria-label="Hesap">
            {yonetici && (
              <a className="hesap__oge" role="menuitem" href="#/panel" onClick={() => setAcik(false)}>
                İçerik yönetimi
              </a>
            )}
            <a
              className="hesap__oge"
              role="menuitem"
              href="#/ogretmen"
              onClick={() => setAcik(false)}
            >
              Öğretmen paneli
            </a>
            <a className="hesap__oge" role="menuitem" href="#/profil" onClick={() => setAcik(false)}>
              Profil
            </a>
            <button
              type="button"
              role="menuitem"
              className="hesap__oge hesap__oge--cikis"
              onClick={() => {
                setAcik(false);
                onCikis();
              }}
            >
              Çıkış yap
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
