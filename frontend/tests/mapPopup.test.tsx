import type { CoastalFeature, MarineAlert } from '@saagardrishti/shared';
import { act, cleanup, render } from '@testing-library/react';
import L from 'leaflet';
import { MapContainer } from 'react-leaflet';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';

import { MapMarks } from '@/components/map/MapMarks';
import { uiText } from '@/lib/i18n';

const t = uiText('en');

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { get: () => 900 });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { get: () => 700 });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const alert = {
  id: 'a1',
  headline: 'Strong wind warning',
  issuedBy: 'IMD',
  severity: 'severe',
  areas: ['Tamil Nadu'],
  centroid: { latitude: 13.1, longitude: 80.6 },
} as unknown as MarineAlert;

const harbour = {
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [80.3, 13.1] },
  properties: { id: 'h1', name: 'Chennai Port', state: 'Tamil Nadu', kind: 'major_port' },
} as unknown as CoastalFeature;

// An open popup that is updated by a movement pans the map, which moves it again, for ever.
it.each([
  ['warning', [alert], [], 'Strong wind warning'],
  ['harbour', [], [harbour], 'Chennai Port'],
] as const)('a movement does not update an open %s popup', (_kind, alerts, harbours, words) => {
  let map: L.Map | null = null;
  const { container } = render(
    <MapContainer
      center={[13.1, 80.4]}
      zoom={9}
      ref={(made) => {
        map = made ?? map;
      }}
    >
      <MapMarks
        zones={[]}
        selectedId={null}
        onSelectZone={() => undefined}
        harbours={[...harbours]}
        keyHarbourIds={new Set(['h1'])}
        alerts={[...alerts]}
        position={null}
        route={null}
        seaMarks={[]}
        t={t}
      />
    </MapContainer>,
  );
  const marker = container.querySelector<HTMLElement>(`.leaflet-marker-icon[title*="${words}"]`);
  act(() => marker?.click());
  expect(container.querySelector('.leaflet-popup')?.textContent).toContain(words);

  const update = vi.spyOn(L.Popup.prototype, 'update');
  act(() => {
    map!.fire('moveend');
  });
  expect(update).not.toHaveBeenCalled();
});
