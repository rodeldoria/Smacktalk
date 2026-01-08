import { cn, formatScore, formatDifferential } from '@/lib/utils'
import type { BookPlayer } from '@/types'

interface PlayerStatsTableProps {
  players: BookPlayer[]
  showTeamSide?: boolean
}

export function PlayerStatsTable({ players, showTeamSide = true }: PlayerStatsTableProps) {
  const loserPlayers = players.filter((p) => p.teamSide === 'loser')
  const winnerPlayers = players.filter((p) => p.teamSide === 'winner')

  const sortedLoserPlayers = [...loserPlayers].sort(
    (a, b) => a.pointDifferential - b.pointDifferential
  )

  return (
    <div className="space-y-6">
      {showTeamSide && loserPlayers.length > 0 && (
        <div>
          <h5 className="font-medium text-destructive mb-2">Loser's Players</h5>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left p-3">Player</th>
                  <th className="text-left p-3">Pos</th>
                  <th className="text-right p-3">Actual</th>
                  <th className="text-right p-3">Projected</th>
                  <th className="text-right p-3">Diff</th>
                </tr>
              </thead>
              <tbody>
                {sortedLoserPlayers.map((player, index) => (
                  <tr
                    key={player.id || index}
                    className={cn(
                      'border-t',
                      player.pointDifferential < -5 && 'bg-red-50 dark:bg-red-900/10'
                    )}
                  >
                    <td className="p-3">
                      <div>
                        <span className="font-medium">{player.playerName}</span>
                        {player.nflTeam && (
                          <span className="text-muted-foreground ml-1">
                            ({player.nflTeam})
                          </span>
                        )}
                      </div>
                      {player.statLine && (
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {player.statLine}
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-muted-foreground">{player.position}</td>
                    <td className="p-3 text-right font-medium">
                      {formatScore(player.pointsScored)}
                    </td>
                    <td className="p-3 text-right text-muted-foreground">
                      {formatScore(player.pointsProjected)}
                    </td>
                    <td
                      className={cn(
                        'p-3 text-right font-semibold',
                        player.pointDifferential >= 0
                          ? 'text-green-600'
                          : 'text-red-600'
                      )}
                    >
                      {formatDifferential(player.pointDifferential)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showTeamSide && winnerPlayers.length > 0 && (
        <div>
          <h5 className="font-medium text-green-600 mb-2">Winner's Players</h5>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left p-3">Player</th>
                  <th className="text-left p-3">Pos</th>
                  <th className="text-right p-3">Actual</th>
                  <th className="text-right p-3">Projected</th>
                  <th className="text-right p-3">Diff</th>
                </tr>
              </thead>
              <tbody>
                {winnerPlayers.map((player, index) => (
                  <tr
                    key={player.id || index}
                    className={cn(
                      'border-t',
                      player.pointDifferential > 5 && 'bg-green-50 dark:bg-green-900/10'
                    )}
                  >
                    <td className="p-3">
                      <div>
                        <span className="font-medium">{player.playerName}</span>
                        {player.nflTeam && (
                          <span className="text-muted-foreground ml-1">
                            ({player.nflTeam})
                          </span>
                        )}
                      </div>
                      {player.statLine && (
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {player.statLine}
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-muted-foreground">{player.position}</td>
                    <td className="p-3 text-right font-medium">
                      {formatScore(player.pointsScored)}
                    </td>
                    <td className="p-3 text-right text-muted-foreground">
                      {formatScore(player.pointsProjected)}
                    </td>
                    <td
                      className={cn(
                        'p-3 text-right font-semibold',
                        player.pointDifferential >= 0
                          ? 'text-green-600'
                          : 'text-red-600'
                      )}
                    >
                      {formatDifferential(player.pointDifferential)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
