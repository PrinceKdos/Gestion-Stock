import { useEffect, useState } from 'react'
import { Users, UserPlus, ShieldAlert, CheckCircle, XCircle } from 'lucide-react'
import api from '../services/api'

export default function UsersManagement({ utilisateur, setNotification }) {
  const [utilisateurs, setUtilisateurs] = useState([])
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')
  const [modalOuvert, setModalOuvert] = useState(false)

  const [nouveauUser, setNouveauUser] = useState({
    nom: '',
    email: '',
    password: '',
    role: 'GERANT',
  })

  const chargerUtilisateurs = async () => {
    setChargement(true)
    setErreur('')
    try {
      const res = await api.get('/users')
      setUtilisateurs(res.data)
    } catch (err) {
      if (err.response?.status === 403) {
        setErreur('Accès réservé aux administrateurs.')
      } else {
        setErreur(err.response?.data?.message || 'Erreur lors du chargement des utilisateurs.')
      }
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    chargerUtilisateurs()
  }, [])

  const creerUtilisateur = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      await api.post('/users', nouveauUser)
      setModalOuvert(false)
      setNouveauUser({ nom: '', email: '', password: '', role: 'GERANT' })
      setNotification('Utilisateur créé avec succès !')
      chargerUtilisateurs()
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la création de l’utilisateur.')
    }
  }

  const basculerActif = async (user) => {
    try {
      await api.patch(`/users/${user.id}`, { actif: !user.actif })
      setNotification(`Compte de ${user.nom} ${!user.actif ? 'activé' : 'désactivé'}.`)
      chargerUtilisateurs()
    } catch (err) {
      setNotification(err.response?.data?.message || 'Erreur lors de la modification du statut.')
    }
  }

  if (utilisateur?.role !== 'ADMIN') {
    return (
      <section className="carte page-en-construction">
        <div className="page-construction-icone">
          <ShieldAlert size={30} />
        </div>
        <h2>Accès restreint</h2>
        <p>Le service administrateur est strictement réservé à la gestion des utilisateurs.</p>
      </section>
    )
  }

  return (
    <section className="carte tableau-carte">
      <div className="carte-entete">
        <div>
          <h2>Gestion des utilisateurs</h2>
          <p>Création et administration des comptes (Admin, Gérant, Propriétaire).</p>
        </div>
        <button className="bouton-principal" onClick={() => setModalOuvert(true)}>
          <UserPlus size={17} />
          Nouvel utilisateur
        </button>
      </div>

      {modalOuvert && (
        <div className="modal-fond">
          <form onSubmit={creerUtilisateur} className="modal-carte">
            <h3>Créer un utilisateur</h3>
            <p>Remplis les informations du nouveau compte.</p>

            <label htmlFor="nomUser">Nom complet</label>
            <input
              id="nomUser"
              type="text"
              value={nouveauUser.nom}
              onChange={(e) => setNouveauUser({ ...nouveauUser, nom: e.target.value })}
              placeholder="Ex: Jean Dupont"
              required
            />

            <label htmlFor="emailUser">Adresse email</label>
            <input
              id="emailUser"
              type="email"
              value={nouveauUser.email}
              onChange={(e) => setNouveauUser({ ...nouveauUser, email: e.target.value })}
              placeholder="Ex: jean@stock.local"
              required
            />

            <label htmlFor="passUser">Mot de passe temporaire</label>
            <input
              id="passUser"
              type="password"
              value={nouveauUser.password}
              onChange={(e) => setNouveauUser({ ...nouveauUser, password: e.target.value })}
              placeholder="Ex: Secret123!"
              required
            />

            <label htmlFor="roleUser">Rôle</label>
            <select
              id="roleUser"
              value={nouveauUser.role}
              onChange={(e) => setNouveauUser({ ...nouveauUser, role: e.target.value })}
              style={{ padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px' }}
              required
            >
              <option value="GERANT">Gérant de stock</option>
              <option value="PROPRIETAIRE">Propriétaire</option>
              <option value="ADMIN">Administrateur</option>
            </select>

            {erreur && <p className="message-erreur">{erreur}</p>}

            <div className="modal-actions">
              <button
                type="button"
                className="bouton-secondaire"
                onClick={() => setModalOuvert(false)}
              >
                Annuler
              </button>
              <button type="submit" className="bouton-principal">
                Créer le compte
              </button>
            </div>
          </form>
        </div>
      )}

      {erreur && !modalOuvert && (
        <div className="message-erreur" style={{ margin: '20px' }}>
          {erreur}
        </div>
      )}

      {chargement ? (
        <p className="etat-chargement">Chargement des utilisateurs...</p>
      ) : utilisateurs.length === 0 ? (
        <div className="etat-vide">
          <Users size={36} />
          <h3>Aucun utilisateur</h3>
          <p>Aucun compte enregistré.</p>
        </div>
      ) : (
        <div className="tableau-conteneur">
          <table className="tableau-produits">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {utilisateurs.map((u) => (
                <tr key={u.id}>
                  <td>
                    <span className="reference-produit">{u.id}</span>
                  </td>
                  <td>
                    <strong>{u.nom}</strong>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span className="reference-produit" style={{ background: '#e0e7ff', color: '#4f46e5' }}>
                      {u.role}
                    </span>
                  </td>
                  <td>
                    <span className={`badge-etat ${u.actif ? 'badge-succes' : 'badge-danger'}`}>
                      {u.actif ? 'Actif' : 'Désactivé'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="bouton-secondaire"
                      style={{ padding: '6px 10px', fontSize: '11px' }}
                      onClick={() => basculerActif(u)}
                    >
                      {u.actif ? 'Désactiver' : 'Activer'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
