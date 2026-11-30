import { MatchHeader } from './matchHeader.model';

/**
 * The feed is polymorphic, discriminated by commType:
 *   - "commentary"      ball-by-ball text           (matchId, commText)
 *   - "over-separator"  end-of-over summary         (matchId, overSeparator)
 *   - "snippet"         embedded social post        (socialFeed, no matchId)
 */
export interface CommentaryItem {
  commType: 'commentary' | 'snippet' | 'over-separator';
  timestamp: number;
  inningsId: number;
  matchId?: number;
  commText?: string;
  event?: string[];
  teamName?: string;
  overSeparator?: { overNumber: number; overRuns: number; batTeamObj: { teamName: string; teamScore: string } };
  socialFeed?: { postId: string; socialType: string; text: string };
}

export interface MiniScore {
  inningsId: number;
  batTeam: { teamId: number; teamScore: number; teamWkts: number };
  status: string;
  batsmanStriker: { id: number; name: string; runs: number; balls: number; playerUrl: string };
}

export interface CommentaryResponse {
  matchCommentary: Record<string, CommentaryItem>;
  miniscore: MiniScore;
  matchHeader: MatchHeader;
  page: string;
  responseLastUpdated: number;
}

export interface QuickAccessItem {
  name: string;
  url: string;
  iconName: string;
  showToPaidUsers: boolean;
}

export interface QuickAccessResponse {
  items: QuickAccessItem[];
}
