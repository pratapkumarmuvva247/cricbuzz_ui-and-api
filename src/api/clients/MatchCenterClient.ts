import { BaseApiClient, TimedResponse } from './BaseApiClient';
import { Endpoints } from '../endpoints/endpoints';
import { ScorecardResponse } from '../models/scorecard.model';
import { CommentaryResponse, QuickAccessResponse } from '../models/commentary.model';

/** Domain client for the /api/mcenter/* family. */
export class MatchCenterClient extends BaseApiClient {
  getScorecard(matchId: number): Promise<TimedResponse<ScorecardResponse>> {
    return this.get<ScorecardResponse>(Endpoints.scorecard(matchId));
  }

  getCommentary(matchId: number): Promise<TimedResponse<CommentaryResponse>> {
    return this.get<CommentaryResponse>(Endpoints.commentary(matchId));
  }

  getQuickAccess(matchId: number): Promise<TimedResponse<QuickAccessResponse>> {
    return this.get<QuickAccessResponse>(Endpoints.quickAccess(matchId));
  }

  getRaw(path: string): Promise<TimedResponse<unknown>> {
    return this.get<unknown>(path);
  }
}
