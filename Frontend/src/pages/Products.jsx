import { useState } from 'react'
import { Package, Plus } from 'lucide-react'
import { fcfa } from '../utils'
import api from '../services/api'

export default function Products({ produits, categories, chargement, chargerProduits, setNotification }) {
  const [modalOuvert, setModalOuvert] = useState(false)
  const [nouveau, setNouveau] = useState({
    reference: '',
    nom: '',
    categorieId: categories[0]?.id ? String(categories[0].id) : '',
    prix: '',
    seuilAlerte: '5',
  })
  const [erreurForm, setErreurForm] = useState('')

  const creer = async (e) => {
    e.preventDefault()
    setErreurForm('')
    try {
      await api.post('/products', {
        ...(nouveau.reference && nouveau.reference.trim() !== '' ? { reference: nouveau.reference.trim() } : {}),
        nom: nouveau.nom,
        categorieId: Number(nouveau.categorieId),
        prix: Number(nouveau.prix),
        seuilAlerte: Number(nouveau.seuilAlerte),
      })
      setModalOuvert(false)
      setNouveau({
        reference: '',
        nom: '',
        categorieId: categories[0]?.id ? String(categories[0].id) : '',
        prix: '',
        seuilAlerte: '5',
      })
      setNotification('Produit créé avec succès !')
      chargerProduits()
    } catch (err) {
      setErreurForm(err.response?.data?.message || 'Erreur lors de la création du produit.')
    }
  }

  return (
    <section className="carte tableau-carte">
      <div className="carte-entete">
        <div>
          <h2>Liste des produits</h2>
          <p>Gestion et ajout de nouveaux produits connectés à l’API.</p>
        </div>
        <button className="bouton-principal" onClick={() => setModalOuvert(true)}>
          <Plus size={17} />
          Nouveau produit
        </button>
      </div>

      {modalOuvert && (
        <div className="modal-fond">
          <form onSubmit={creer} className="modal-carte">
            <h3>Ajouter un nouveau produit</h3>
            <p>Remplis les informations du produit pour l’enregistrer.</p>

            <label htmlFor="refProd">Référence (générée automatiquement si vide)</label>
            <input
              id="refProd"
              type="text"
              value={nouveau.reference}
              onChange={(e) => setNouveau({ ...nouveau, reference: e.target.value })}
              placeholder="Laisser vide pour génération auto (ex: ELE-001)"
            />

            <label htmlFor="nomProd">Nom du produit</label>
            <input
              id="nomProd"
              type="text"
              value={nouveau.nom}
              onChange={(e) => setNouveau({ ...nouveau, nom: e.target.value })}
              placeholder="Ex: Ordinateur portable"
              required
            />

            <label htmlFor="catProd">Catégorie</label>
            <select
              id="catProd"
              value={nouveau.categorieId}
              onChange={(e) => setNouveau({ ...nouveau, categorieId: e.target.value })}
              required
            >
              <option value="">Sélectionner une catégorie</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.nom}
                </option>
              ))}
            </select>

            <label htmlFor="prixProd">Prix unitaire (FCFA)</label>
            <input
              id="prixProd"
              type="number"
              step="any"
              value={nouveau.prix}
              onChange={(e) => setNouveau({ ...nouveau, prix: e.target.value })}
              placeholder="Ex: 150000"
              required
            />

            <label htmlFor="seuilProd">Seuil d’alerte</label>
            <input
              id="seuilProd"
              type="number"
              value={nouveau.seuilAlerte}
              onChange={(e) => setNouveau({ ...nouveau, seuilAlerte: e.target.value })}
              placeholder="Ex: 5"
              required
            />

            {erreurForm && <p className="message-erreur">{erreurForm}</p>}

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
        <p className="etat-chargement">Chargement des produits...</p>
      ) : produits.length === 0 ? (
        <div className="etat-vide">
          <Package size={36} />
          <h3>Aucun produit enregistré</h3>
          <p>Ajoute des produits dans ta base de données.</p>
        </div>
      ) : (
        <div className="tableau-conteneur">
          <table className="tableau-produits">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Nom</th>
                <th>Catégorie</th>
                <th>Stock</th>
                <th>Seuil d’alerte</th>
                <th>Prix</th>
                <th>État</th>
              </tr>
            </thead>
            <tbody>
              {produits.map((produit) => {
                const alerte = produit.enAlerte || produit.stock <= produit.seuil

                return (
                  <tr key={produit.id ?? produit.reference}>
                    <td>
                      <span className="reference-produit">{produit.reference}</span>
                    </td>
                    <td>
                      <strong>{produit.nom}</strong>
                    </td>
                    <td>{produit.categorie}</td>
                    <td>{produit.stock}</td>
                    <td>{produit.seuil}</td>
                    <td>{fcfa(produit.prix)}</td>
                    <td>
                      <span className={`badge-etat ${alerte ? 'badge-danger' : 'badge-succes'}`}>
                        {alerte ? 'Stock bas' : 'Disponible'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
