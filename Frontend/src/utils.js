export const fcfa = (montant) =>
  new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(Number(montant) || 0) + ' FCFA'

export const lireUtilisateur = () => {
  try {
    const utilisateur = localStorage.getItem('utilisateur')
    return utilisateur ? JSON.parse(utilisateur) : null
  } catch {
    return null
  }
}
