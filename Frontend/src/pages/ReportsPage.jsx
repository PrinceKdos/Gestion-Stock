import { useEffect, useState } from 'react'
import { ChartNoAxesCombined, TrendingUp, Package, TriangleAlert, RefreshCw, Calendar } from 'lucide-react'
import { fcfa } from '../utils'
import api from '../services/api'

export default function Reports() {
  const [rapportStock, setRapportStock] = useState(null)
  const [rapportMouvements, setRapportMouvements] = useState(null)
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const chargerRapports = async () => {
    setChargement(true)
    setErreur('')
    try {
      const [resStock, resMvt] = await Promise.all([
        api.get('/reports/stock'),
        api.get('/reports/mouvements', { params: { from: from || undefined, to: to || undefined } }),
      ])
      setRapportStock(resStock.data)
      setRapportMouvements(resMvt.data)
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors du chargement des rapports.')
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    chargerRapports()
  }, [from, to])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <section className="bienvenue">
        <div>
          <h2>Rapports et Statistiques</h2>
          <p>Analyse financière du stock et synthèse des mouvements par période.</p>
        </div>
        <button className="bouton-secondaire" onClick={chargerRapports} disabled={chargement}>
          <RefreshCw size={17} className={chargement ? 'rotation' : ''} />
          Actualiser
        </button>
      </section>

      {erreur && <div className="message-erreur">{erreur}</div>}

      {/* Filtre par période */}
      <section className="carte" style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={18} color="#64748b" />
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>Filtrer par période :</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label style={{ fontSize: '12px', color: '#64748b' }}>Du</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px' }}
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label style={{ fontSize: '12px', color: '#64748b' }}>Au</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px' }}
          />
        </div>
        {(from || to) && (
          <button
            className="bouton-secondaire"
            style={{ padding: '6px 12px', fontSize: '11px' }}
            onClick={() => { setFrom(''); setTo(''); }}
          >
            Réinitialiser
          </button>
        )}
      </section>

      {/* Synthèse Stock */}
      {rapportStock && (
        <div className="grille-statistiques">
          <article className="carte-statistique">
            <div className="statistique-icone bleu">
              <Package size={22} />
            </div>
            <div className="statistique-texte">
              <p>Produits référencés</p>
              <h3>{rapportStock.nombreProduits}</h3>
              <span>Quantité totale : {rapportStock.quantiteTotale}</span>
            </div>
          </article>

          <article className="carte-statistique">
            <div className="statistique-icone vert">
              <TrendingUp size={22} />
            </div>
            <div className="statistique-texte">
              <p>Valeur totale du stock</p>
              <h3>{fcfa(rapportStock.valeurTotale)}</h3>
              <span>Évaluation en temps réel</span>
            </div>
          </article>

          <article className="carte-statistique">
            <div className="statistique-icone orange">
              <TriangleAlert size={22} />
            </div>
            <div className="statistique-texte">
              <p>Produits en alerte</p>
              <h3>{rapportStock.produitsEnAlerte.length}</h3>
              <span>Nécessitent un réapprovisionnement</span>
            </div>
          </article>
        </div>
      )}

      {/* Tableau par catégorie */}
      {rapportStock && rapportStock.parCategorie && rapportStock.parCategorie.length > 0 && (
        <section className="carte tableau-carte">
          <div className="carte-entete">
            <div>
              <h2>Valeur du stock par catégorie</h2>
              <p>Répartition financière et quantitative par catégorie de produits.</p>
            </div>
          </div>
          <div className="tableau-conteneur">
            <table className="tableau-produits">
              <thead>
                <tr>
                  <th>Catégorie</th>
                  <th>Nombre de produits</th>
                  <th>Quantité en stock</th>
                  <th>Valeur totale</th>
                </tr>
              </thead>
              <tbody>
                {rapportStock.parCategorie.map((cat) => (
                  <tr key={cat.categorieId}>
                    <td><strong>{cat.categorie}</strong></td>
                    <td>{cat.nombreProduits}</td>
                    <td>{cat.quantite}</td>
                    <td>{fcfa(cat.valeur)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Synthèse Mouvements sur la période */}
      {rapportMouvements && (
        <section className="carte tableau-carte">
          <div className="carte-entete">
            <div>
              <h2>Mouvements sur la période</h2>
              <p>Synthèse des entrées et des sorties enregistrées.</p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '20px', padding: '24px' }}>
            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ color: '#16a34a', fontSize: '15px', marginBottom: '8px' }}>Entrées</h3>
              <p style={{ fontSize: '13px', color: '#64748b' }}>Nombre : <strong>{rapportMouvements.entrees.nombre}</strong></p>
              <p style={{ fontSize: '13px', color: '#64748b' }}>Quantité : <strong>{rapportMouvements.entrees.quantite}</strong></p>
              <p style={{ fontSize: '13px', color: '#64748b' }}>Valeur : <strong>{fcfa(rapportMouvements.entrees.valeur)}</strong></p>
            </div>

            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ color: '#dc2626', fontSize: '15px', marginBottom: '8px' }}>Sorties</h3>
              <p style={{ fontSize: '13px', color: '#64748b' }}>Nombre : <strong>{rapportMouvements.sorties.nombre}</strong></p>
              <p style={{ fontSize: '13px', color: '#64748b' }}>Quantité : <strong>{rapportMouvements.sorties.quantite}</strong></p>
              <p style={{ fontSize: '13px', color: '#64748b' }}>Valeur : <strong>{fcfa(rapportMouvements.sorties.valeur)}</strong></p>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
