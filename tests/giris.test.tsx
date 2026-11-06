/**
 * Giriş sekmesi: ana gezinmede "Giriş" var; sayfa öğretmen girişine, yönetim
 * paneline ve canlı yarışmaya bağlantı verir; axe ihlali yok.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';

beforeEach(() => {
  cleanup();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } })),
  );
});

describe('Giriş sayfası', () => {
  it('ana gezinmede seçili sekme olarak görünür ve bağlantıları içerir', async () => {
    window.location.hash = '#/giris';
    const { App } = await import('../src/app/App');
    const { container } = render(<App />);
    await screen.findByRole('heading', { level: 1, name: 'Giriş' });

    const nav = screen.getByRole('navigation', { name: /ana gezinme/i });
    expect(within(nav).getByRole('link', { name: 'Giriş' }).getAttribute('aria-current')).toBe('page');

    const secenekler = screen.getByRole('navigation', { name: 'Giriş seçenekleri' });
    const yollar = [...secenekler.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(yollar).toEqual(['#/canli', '#/ogretmen', '#/canli/kur', '#/panel']);

    const sonuc = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(sonuc.violations).toEqual([]);
  });
});
