import { useState } from 'react'
import { Tags, FolderPlus } from 'lucide-react'
import api from '../services/api'

export default function Categories({ categories, chargement, chargerCategories, setNotification }) {
  const [modalOuvert, setModalOuvert] = useState(false)
  const [nom, setNom] = useState('')
  const [erreur, setErreur] = useState('')

  const creer = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      await api.post('/categories', { nom })
      setModalOuvert(false)
      setNom('')
      setNotification('Catégorie créée avec succès !')
      chargerCategories()
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la création.')
    }
  }

  return (
    <section className="carte tableau-carte">
      <div className="carte-entete">
        <div>
          <h2>Gestion des catégories</h2>
          <p>Liste des catégories de produits enregistrées.</p>
        </div>
        <button className="bouton-principal" onClick={() => setModalOuvert(true)}>
          <FolderPlus size={17} />
          Nouvelle catégorie
        </button>
      </div>

      {modalOuvert && (
        <div className="modal-fond">
          <form onSubmit={creer} className="modal-carte">
            <h3>Ajouter une catégorie</h3>
            <p>Indique le nom de la nouvelle catégorie.</p>

            <label htmlFor="nomCat">Nom de la catégorie</label>
            <input
              id="nomCat"
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Ex: Électronique"
              required
            />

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
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {chargement ? (
        <p className="etat-chargement">Chargement des catégories...</p>
      ) : categories.length === 0 ? (
        <div className="etat-vide">
          <Tags size={36} />
          <h3>Aucune catégorie</h3>
          <p>Crée ta première catégorie pour classer tes produits.</p>
        </div>
      ) : (
        <div className="tableau-conteneur">
          <table className="tableau-produits">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom de la catégorie</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <span className="reference-produit">{cat.id}</span>
                  </td>
                  <td>
                    <strong>{cat.nom}</strong>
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
