import { useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { fcfa } from '../utils'
import api from '../services/api'

export default function Movements({ mouvements, produits, chargement, chargerMouvements, chargerProduits, setNotification }) {
  const [modalOuvert, setModalOuvert] = useState(false)
  const [typeMouvement, setTypeMouvement] = useState('ENTREE')
  const [form, setForm] = useState({ produitId: '', quantite: '', motif: '' })
  const [erreur, setErreur] = useState('')

  const enregistrer = async (e) => {
    e.preventDefault()
    setErreur('')
    try {
      await api.post('/stock/mouvements', {
        produitId: Number(form.produitId),
        type: typeMouvement,
        quantite: Number(form.quantite),
        motif: form.motif || undefined,
      })
      setModalOuvert(false)
      setForm({ produitId: '', quantite: '', motif: '' })
      setNotification(`Mouvement de stock (${typeMouvement}) enregistré !`)
      chargerProduits()
      chargerMouvements()
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de l’enregistrement du mouvement.')
    }
  }

  return (
    <section className="carte tableau-carte">
      <div className="carte-entete">
        <div>
          <h2>Mouvements de stock</h2>
          <p>Historique des entrées et sorties de stock.</p>
        </div>
        <button className="bouton-principal" onClick={() => setModalOuvert(true)}>
          <ArrowLeftRight size={17} />
          Enregistrer un mouvement
        </button>
      </div>

      {modalOuvert && (
        <div className="modal-fond">
          <form onSubmit={enregistrer} className="modal-carte">
            <h3>Nouveau mouvement de stock</h3>
            <p>Enregistre une entrée ou une sortie de stock.</p>

            <label>Type de mouvement</label>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
              <button
                type="button"
                className={typeMouvement === 'ENTREE' ? 'bouton-principal' : 'bouton-secondaire'}
                style={{ flex: 1 }}
                onClick={() => setTypeMouvement('ENTREE')}
              >
                Entrée
              </button>
              <button
                type="button"
                className={typeMouvement === 'SORTIE' ? 'bouton-principal' : 'bouton-secondaire'}
                style={{ flex: 1, background: typeMouvement === 'SORTIE' ? '#dc2626' : undefined }}
                onClick={() => setTypeMouvement('SORTIE')}
              >
                Sortie
              </button>
            </div>

            <label htmlFor="selectProd">Produit</label>
            <select
              id="selectProd"
              value={form.produitId}
              onChange={(e) => setForm({ ...form, produitId: e.target.value })}
              style={{ padding: '10px 14px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '13px' }}
              required
            >
              <option value="">Sélectionner un produit</option>
              {produits.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.reference} - {p.nom} (Stock: {p.stock})
                </option>
              ))}
            </select>

            <label htmlFor="qteMvt">Quantité</label>
            <input
              id="qteMvt"
              type="number"
              min="1"
              value={form.quantite}
              onChange={(e) => setForm({ ...form, quantite: e.target.value })}
              placeholder="Ex: 10"
              required
            />

            <label htmlFor="motifMvt">Motif (optionnel)</label>
            <input
              id="motifMvt"
              type="text"
              value={form.motif}
              onChange={(e) => setForm({ ...form, motif: e.target.value })}
              placeholder="Ex: Réapprovisionnement fournisseur"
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
                Valider
              </button>
            </div>
          </form>
        </div>
      )}

      {chargement ? (
        <p className="etat-chargement">Chargement des mouvements...</p>
      ) : mouvements.length === 0 ? (
        <div className="etat-vide">
          <ArrowLeftRight size={36} />
          <h3>Aucun mouvement</h3>
          <p>Les entrées et sorties de stock enregistrées apparaîtront ici.</p>
        </div>
      ) : (
        <div className="tableau-conteneur">
          <table className="tableau-produits">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Produit</th>
                <th>Quantité</th>
                <th>Prix U.</th>
                <th>Motif</th>
              </tr>
            </thead>
            <tbody>
              {mouvements.map((m) => (
                <tr key={m.id}>
                  <td>{new Date(m.date).toLocaleString()}</td>
                  <td>
                    <span className={`badge-etat ${m.type === 'ENTREE' ? 'badge-succes' : 'badge-danger'}`}>
                      {m.type}
                    </span>
                  </td>
                  <td>
                    <strong>{m.produit?.nom || `Produit #${m.produit?.id}`}</strong>
                  </td>
                  <td>{m.quantite}</td>
                  <td>{fcfa(m.prixUnitaire)}</td>
                  <td>{m.motif || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
