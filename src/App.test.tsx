import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from './App';

// Servis her istekte 1 saniye bekler.
const AFTER_REQUEST = { timeout: 3000 };

// gorevler.json içindeki görev numaraları.
const BLOCKED_ID = '#140'; // In Progress, 1 / 2 alt görev
const TODO_ID = '#7'; // To Do

function column(name: string) {
  return within(screen.getByRole('region', { name: new RegExp(`^${name}`) }));
}

function card(columnName: string, taskNumber: string) {
  return within(column(columnName).getByText(taskNumber).closest('li')!);
}

async function openBoard(query = '') {
  window.history.replaceState(null, '', `/${query}`);
  render(<App />);
  await screen.findByRole('region', { name: /^To Do/ }, AFTER_REQUEST);
}

beforeEach(() => window.history.replaceState(null, '', '/'));
afterEach(cleanup);

it('yükleme hatasını gösterir ve tekrar deneyince panoyu açar', async () => {
  window.history.replaceState(null, '', '/?hata=1');
  render(<App />);
  expect(screen.getByText('Görevler yükleniyor…')).toBeDefined();

  await userEvent.click(await screen.findByRole('button', { name: 'Tekrar dene' }, AFTER_REQUEST));
  expect(await screen.findByRole('region', { name: /^To Do/ }, AFTER_REQUEST)).toBeDefined();
});

it("açık alt görevi olan görevi Done'a taşımaz, alt görev bitince taşır", async () => {
  await openBoard();
  const moveButton = () => card('In Progress', BLOCKED_ID).getByRole('button', { name: /^Done'a/ });

  expect(card('In Progress', BLOCKED_ID).getByText('1 alt görev tamamlanmadı.')).toBeDefined();
  await userEvent.click(moveButton()); // taşımaz, alt görevleri açar
  expect(column('Done').queryByText(BLOCKED_ID)).toBeNull();

  await userEvent.click(
    card('In Progress', BLOCKED_ID).getByRole('checkbox', { checked: false }),
  );
  await userEvent.click(moveButton());
  expect(column('Done').getByText(BLOCKED_ID)).toBeDefined();
});

it('taşıma kaydedilemezse kartı eski sütununa geri alır', async () => {
  await openBoard('?hata=kayit');

  await userEvent.click(card('To Do', TODO_ID).getByRole('button', { name: /^In Progress'e/ }));
  expect(column('In Progress').getByText(TODO_ID)).toBeDefined();

  await waitFor(() => expect(column('To Do').getByText(TODO_ID)).toBeDefined(), AFTER_REQUEST);
  expect(card('To Do', TODO_ID).getByText(/Kaydedilemedi/)).toBeDefined();
});

it('arama ve filtreyi birlikte uygular, sonuç yoksa temizlemeyi önerir', async () => {
  await openBoard('?kisi=yok');
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(5);

  await userEvent.type(screen.getByRole('searchbox'), 'odeme');
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1);

  await userEvent.type(screen.getByRole('searchbox'), ' xyz');
  await userEvent.click(screen.getByRole('button', { name: 'Filtreleri temizle' }));
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(200);
});

it('sürüklenen kart için izin verilmeyen sütunda nedeni gösterir, izin verilene taşır', async () => {
  await openBoard();
  const dragged = column('To Do').getByText(TODO_ID).closest('li')!;

  fireEvent.dragStart(dragged, { dataTransfer: {} });
  expect(column('Done').getByText('Görev önce In Progress sütununa taşınmalı.')).toBeDefined();

  fireEvent.drop(screen.getByRole('region', { name: /^Done/ }));
  expect(column('To Do').getByText(TODO_ID)).toBeDefined();

  fireEvent.dragStart(dragged, { dataTransfer: {} });
  fireEvent.drop(screen.getByRole('region', { name: /^In Progress/ }));
  expect(column('In Progress').getByText(TODO_ID)).toBeDefined();
});

it('ekip şeridinde seçilen kişinin görevlerini gösterir, ikinci tıklamada seçimi kaldırır', async () => {
  await openBoard();
  const unassigned = screen.getByRole('button', { name: /^Atanmamış/ });

  await userEvent.click(unassigned);
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(5);
  expect(window.location.search).toBe('?kisi=yok');

  await userEvent.click(unassigned);
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(200);
});
