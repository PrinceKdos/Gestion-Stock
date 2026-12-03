import { useState } from 'react'
import { Package, LockKeyhole } from 'lucide-react'
import api from '../services/api'

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreurConnexion, setErreurConnexion] = useState('')
  const [chargementConnexion, setChargementConnexion] = useState(false)

  const connecter = async (e) => {
    e.preventDefault()
    setErreurConnexion('')
    setChargementConnexion(true)

    try {
      const reponse = await api.post('/auth/login', {
        email,
        password: motDePasse,
      })

      const nouveauToken = reponse.data.access_token
      const nouvelUtilisateur = reponse.data.user

      if (!nouveauToken) {
        throw new Error('Le serveur n’a pas retourné de token.')
      }

      localStorage.setItem('token', nouveauToken)

      if (nouvelUtilisateur) {
        localStorage.setItem(
          'utilisateur',
          JSON.stringify(nouvelUtilisateur),
        )
      }

      onLogin(nouveauToken, nouvelUtilisateur)
    } catch (erreur) {
      const statut = erreur.response?.status

      if (statut === 401) {
        setErreurConnexion('Email ou mot de passe incorrect.')
      } else if (!erreur.response) {
        setErreurConnexion(
          'Impossible de contacter le serveur. Vérifie que ton API NestJS fonctionne.',
        )
      } else {
        setErreurConnexion(
          erreur.response?.data?.message ||
            'La connexion a échoué. Réessaie.',
        )
      }
    } finally {
      setChargementConnexion(false)
    }
  }

  return (
    <main className="connexion-page">
      <section className="connexion-carte">
        <div className="connexion-logo">
          <Package size={30} />
        </div>

        <h1>Gestion de stock</h1>
        <p className="connexion-description">
          Connecte-toi pour accéder à ton espace de gestion.
        </p>

        <form onSubmit={connecter} className="connexion-formulaire">
          <label htmlFor="email">Adresse email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="exemple@domaine.com"
            autoComplete="username"
            required
          />

          <label htmlFor="motDePasse">Mot de passe</label>
          <input
            id="motDePasse"
            type="password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            placeholder="Entrez votre mot de passe"
            autoComplete="current-password"
            required
          />

          {erreurConnexion && (
            <p className="message-erreur" role="alert">
              {erreurConnexion}
            </p>
          )}

          <button
            type="submit"
            className="bouton-connexion"
            disabled={chargementConnexion}
          >
            <LockKeyhole size={18} />
            {chargementConnexion
              ? 'Connexion en cours...'
              : 'Se connecter'}
          </button>
        </form>

        <p className="connexion-pied">
          Application de gestion de stock
        </p>
      </section>
    </main>
  )
}
