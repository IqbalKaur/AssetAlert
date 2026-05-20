import { describe, expect, it } from 'vitest';
import { buildAlertsUrl } from './alertsUrl';

describe('buildAlertsUrl', () => {
  it('builds query string with severity and assetName filters', () => {
    const url = buildAlertsUrl(
      { severity: 'Critical', assetName: 'pump' },
      'http://test',
    );

    expect(url).toBe(
      'http://test/api/alerts?severity=Critical&assetName=pump',
    );
  });
});
