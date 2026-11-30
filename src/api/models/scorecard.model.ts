import { MatchHeader } from './matchHeader.model';

export interface Batter {
  batId: number;
  batName: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  outDesc: string;
  wicketCode: string;
  isCaptain: boolean;
  isKeeper: boolean;
}

export interface Bowler {
  bowlerId: number;
  bowlName: string;
  overs: number;
  maidens: number;
  runs: number;
  wickets: number;
  economy: number;
  balls: number;
  no_balls: number;
  wides: number;
}

export interface FallOfWicket {
  batId: number;
  batName: string;
  wktOver: number;
  wktRuns: number;
  wktNbr: number;
}

export interface Innings {
  matchId: number;
  inningsId: number;
  batTeamDetails: {
    batTeamId: number;
    batTeamName: string;
    batTeamShortName: string;
    batsmenData: Record<string, Batter>;
  };
  bowlTeamDetails: {
    bowlTeamId: number;
    bowlTeamName: string;
    bowlTeamShortName: string;
    bowlersData: Record<string, Bowler>;
  };
  scoreDetails: { ballNbr: number; overs: number; runs: number; wickets: number; runRate: number; isDeclared: boolean };
  extrasData: { byes: number; legByes: number; noBalls: number; penalty: number; wides: number; total: number };
  wicketsData: Record<string, FallOfWicket>;
}

export interface ScorecardResponse {
  scoreCard: Innings[];
  matchHeader: MatchHeader;
  status: string;
  isMatchComplete: boolean;
  responseLastUpdated: number;
}
