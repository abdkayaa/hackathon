/**
 * Hesap menüsü (üst çubuktaki avatar) — regresyon testleri.
 *
 * Neden: öğretmen/yönetici girişinden sonra panele dönmek için Ayarlar →
 * "Yetişkinler için" bölümüne inmek gerekiyordu. Avatar artık hesap menüsünü
 * açar; menüden panel, profil ve çıkış tek yerden erişilir.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { HesapMenusu } from '../src/app/HesapMenusu';
import type { OturumKullanicisi } from '../src/lib/oturum';

function kullanici(rol: 'admin' | 'ogretmen'): OturumKullanicisi {
  return {
    id: '1',
    email: `${rol}@kokavi.local`,
    ad: rol === 'admin' ? 'Sistem Yöneticisi' : 'Ayşe Öğretmen',
    rol,
    sonGiris: null,
  };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function menuyuAc(k: OturumKullanicisi, onCikis = vi.fn()) {
  const { container } = render(<HesapMenusu kullanici={k} avatarId="avatar-yildiz" onCikis={onCikis} />);
  return { onCikis, container };
}

describe('HesapMenusu', () => {
  it('admin için panel, öğretmen paneli, profil ve çıkış sunar', async () => {
    const { onCikis } = menuyuAc(kullanici('admin'));
    const dugme = screen.getByRole('button', { name: /hesap menüsü/i });
    expect(dugme.getAttribute('aria-expanded')).toBe('false');

    const kisi = userEvent.setup();
    await kisi.click(dugme);

    expect(dugme.getAttribute('aria-expanded')).toBe('true');
    const menu = screen.getByRole('menu', { name: /hesap/i });
    expect(within(menu).getByRole('menuitem', { name: 'İçerik yönetimi' }).getAttribute('href')).toBe(
      '#/panel',
    );
    expect(
      within(menu).getByRole('menuitem', { name: 'Öğretmen paneli' }).getAttribute('href'),
    ).toBe('#/ogretmen');
    expect(within(menu).getByRole('menuitem', { name: 'Profil' }).getAttribute('href')).toBe(
      '#/profil',
    );

    await kisi.click(within(menu).getByRole('menuitem', { name: 'Çıkış yap' }));
    expect(onCikis).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('öğretmen için içerik yönetimi görünmez, öğretmen paneli görünür', async () => {
    menuyuAc(kullanici('ogretmen'));
    const kisi = userEvent.setup();
    await kisi.click(screen.getByRole('button', { name: /hesap menüsü/i }));

    expect(screen.queryByRole('menuitem', { name: 'İçerik yönetimi' })).toBeNull();
    expect(
      screen.getByRole('menuitem', { name: 'Öğretmen paneli' }).getAttribute('href'),
    ).toBe('#/ogretmen');
  });

  it('açılışta ilk öğe odaklanır; Esc kapatır ve odağı düğmeye döndürür', async () => {
    menuyuAc(kullanici('admin'));
    const kisi = userEvent.setup();
    const dugme = screen.getByRole('button', { name: /hesap menüsü/i });
    await kisi.click(dugme);

    await waitFor(() =>
      expect(document.activeElement?.textContent).toBe('İçerik yönetimi'),
    );

    await kisi.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).toBeNull();
    expect(dugme.getAttribute('aria-expanded')).toBe('false');
    await waitFor(() => expect(document.activeElement).toBe(dugme));
  });

  it('dışarı tıklama menüyü kapatır', async () => {
    menuyuAc(kullanici('admin'));
    const kisi = userEvent.setup();
    await kisi.click(screen.getByRole('button', { name: /hesap menüsü/i }));
    expect(screen.getByRole('menu')).toBeTruthy();

    await kisi.click(document.body);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('menü açıkken axe ihlali yok (WCAG)', async () => {
    const { container } = menuyuAc(kullanici('admin'));
    const kisi = userEvent.setup();
    const dugme = screen.getByRole('button', { name: /hesap menüsü/i });
    await kisi.click(dugme);

    // Bileşen tek başına render edildiği için tarama bileşen kapsamında yapılır
    // (sayfa düzeyindeki landmark kuralları bu testin konusu değil).
    const sonuc = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(sonuc.violations.map((ihlal) => `${ihlal.id}: ${ihlal.help}`)).toEqual([]);
  });
});

describe('üst çubuk — avatardan panele erişim', () => {
  it('giriş yapılmışsa avatar hesap menüsü açar ve İçerik yönetimi #/panel bağlantısı verir', async () => {
    const admin = kullanici('admin');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (girdi: RequestInfo | URL) => {
        const url = String(girdi);
        if (url.includes('/api/auth/ben')) {
          return new Response(JSON.stringify({ kullanici: admin }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }),
    );
    window.location.hash = '';
    const { App } = await import('../src/app/App');
    render(<App />);

    const dugme = await screen.findByRole('button', { name: /hesap menüsü/i });
    const kisi = userEvent.setup();
    await kisi.click(dugme);

    const menu = screen.getByRole('menu', { name: /hesap/i });
    expect(
      within(menu).getByRole('menuitem', { name: 'İçerik yönetimi' }).getAttribute('href'),
    ).toBe('#/panel');
  });
});
