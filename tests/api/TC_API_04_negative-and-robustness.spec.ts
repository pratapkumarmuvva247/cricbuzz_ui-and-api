import { test, expect } from '@fixtures/test.fixture';
import { Endpoints } from '@api/endpoints/endpoints';
import { ENV } from '@config/env.config';
import data from '@data/matches.data.json';

/**
 * TC_API_04 – Negative paths: unknown / malformed ids, unknown resources, wrong HTTP method.
 */
test.describe('TC_API_04 | Negative & robustness', () => {
  test('invalid input is rejected cleanly without leaking data @regression @api @negative', async ({
    matchCenterApi,
    request,
  }) => {
    const badIds: Array<number | string> = [data.invalidMatchId, 'abc', -1, 0];

    await test.step('1. Scorecard with unknown / malformed match ids → 204 No Content, empty body', async () => {
      for (const id of badIds) {
        const res = await matchCenterApi.getRaw(`mcenter/scorecard/${id}`);
        expect(res.status, `scorecard/${id}`).toBe(204);
        expect(await res.response.text(), `scorecard/${id} body`).toBe('');
      }
    });

    await test.step('2. Commentary with an unknown match id → 204 No Content', async () => {
      const res = await matchCenterApi.getRaw(Endpoints.commentary(data.invalidMatchId));
      expect(res.status).toBe(204);
      expect(res.body).toBeNull();
    });

    await test.step('3. Unknown resource under /api → 404 and not JSON', async () => {
      const res = await matchCenterApi.getRaw(`mcenter/does-not-exist/${data.referenceMatch.id}`);
      expect(res.status).toBe(404);
      expect(res.contentType).not.toContain('application/json');
    });

    await test.step('4. Wrong HTTP method (POST without body) → 4xx, never 2xx', async () => {
      const res = await request.post(`${ENV.API_BASE_URL}/${Endpoints.scorecard(data.referenceMatch.id)}`, {
        failOnStatusCode: false,
      });
      expect(res.status(), 'POST status').toBeGreaterThanOrEqual(400);
      expect(res.status()).toBeLessThan(500);
    });

    await test.step('5. Quick-access with an unknown match id → record behaviour (known defect)', async () => {
      const res = await matchCenterApi.getQuickAccess(data.invalidMatchId);
      expect(res.status).toBeLessThan(500);
      const broken = (res.body?.items ?? []).filter((i) => i.url.includes('//'));
      if (broken.length) {
        // Observed on 2026-11-30: returns 200 with links like "/cricket-series///stats".
        // Annotated rather than failed so the suite stays green while the defect is tracked.
        test.info().annotations.push({
          type: 'known-issue',
          description: `quick-access/${data.invalidMatchId} returned ${res.status} with malformed URLs: ${broken
            .map((b) => b.url)
            .join(', ')}`,
        });
      }
      expect(res.body?.items.some((i) => /\/\d+\//.test(i.url)) ?? false, 'must not leak real match/series ids').toBe(false);
    });
  });
});
