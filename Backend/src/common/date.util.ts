// "to=2026-10-31" doit inclure toute la journée du 31 : on ajoute l'heure de fin.
// Si la date contient déjà une heure, on la garde telle quelle.
export function finDeJournee(to: string): string {
  return to.length === 10 ? `${to} 23:59:59` : to;
}

export function debutDeJournee(from: string): string {
  return from.length === 10 ? `${from} 00:00:00` : from;
}
