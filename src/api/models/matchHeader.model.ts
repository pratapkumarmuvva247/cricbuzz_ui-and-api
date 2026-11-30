export interface PlayerRef {
  id: number;
  name: string;
  fullName: string;
  teamName: string;
}

export interface MatchTeamInfo {
  battingTeamId: number;
  battingTeamShortName: string;
  bowlingTeamId: number;
  bowlingTeamShortName: string;
}

export interface MatchHeader {
  matchId: number;
  matchDescription: string;
  matchFormat: 'TEST' | 'ODI' | 'T20' | string;
  complete: boolean;
  state: string;
  status: string;
  matchStartTimestamp: number;
  matchCompleteTimestamp: number;
  tossResults: { tossWinnerId: number; tossWinnerName: string; decision: string };
  result: {
    resultType: string;
    winningTeam: string;
    winningteamId: number;
    winningMargin: number;
    winByRuns: boolean;
    winByInnings: boolean;
  };
  playersOfTheMatch: PlayerRef[];
  matchTeamInfo: MatchTeamInfo[];
}
