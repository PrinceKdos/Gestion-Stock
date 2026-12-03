import { useEffect, useState } from 'react'
import { ClipboardList, RefreshCw, Search } from 'lucide-react'
import api from '../services/api'

export default function LogsPage() {
  const [logs, setLogs] = useState([])
  const [chargement, setChargement] = useState(false)
  const [erreur, setErreur] = useState('')
  const [actionFiltre, setActionFiltre] = useState('')
  const [entiteFiltre, setEntiteFiltre] = useState('')

  const chargerLogs = async () => {
    setChargement(true)
    setErreur('')
    try {
      const res = await api.get('/logs', {
        params: {
          action: actionFiltre || undefined,
          entite: entiteFiltre || undefined,
        },
      })
      setLogs(res.data?.data || res.data || [])
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors du chargement du journal d’activité.')
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    chargerLogs()
  }, [actionFiltre, entiteFiltre])

  return (
    <section className="carte tableau-carte">
      <div className="carte-entete">
        <div>
          <h2>Journal d’activité</h2>
          <p>Traçabilité immuable de toutes les actions effectuées sur l’application.</p>
        </div>
        <button className="bouton-secondaire" onClick={chargerLogs} disabled={chargement}>
          <RefreshCw size={16} className={chargement ? 'rotation' : ''} />
          Actualiser
        </button>
      </div>

      <div style={{ padding: '16px 24px', display: 'flex', gap: '16px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
        <select
          value={actionFiltre}
          onChange={(e) => setActionFiltre(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px' }}
        >
          <option value="">Toutes les actions</option>
          <option value="CONNEXION">CONNEXION</option>
          <option value="CREATION">CREATION</option>
          <option value="MODIFICATION">MODIFICATION</option>
          <option value="SUPPRESSION">SUPPRESSION</option>
          <option value="MOUVEMENT_STOCK">MOUVEMENT_STOCK</option>
        </select>

        <select
          value={entiteFiltre}
          onChange={(e) => setEntiteFiltre(e.target.value)}
          style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '12px' }}
        >
          <option value="">Toutes les entités</option>
          <option value="UTILISATEUR">UTILISATEUR</option>
          <option value="PRODUIT">PRODUIT</option>
          <option value="CATEGORIE">CATEGORIE</option>
          <option value="MOUVEMENT">MOUVEMENT</option>
        </select>

        {(actionFiltre || entiteFiltre) && (
          <button
            className="bouton-secondaire"
            style={{ padding: '6px 12px', fontSize: '11px' }}
            onClick={() => { setActionFiltre(''); setEntiteFiltre(''); }}
          >
            Réinitialiser
          </button>
        )}
      </div>

      {erreur && <div className="message-erreur" style={{ margin: '20px' }}>{erreur}</div>}

      {chargement ? (
        <p className="etat-chargement">Chargement du journal...</p>
      ) : logs.length === 0 ? (
        <div className="etat-vide">
          <ClipboardList size={36} />
          <h3>Aucun journal d’activité</h3>
          <p>Aucune action enregistrée pour le moment.</p>
        </div>
      ) : (
        <div className="tableau-conteneur">
          <table className="tableau-produits">
            <thead>
              <tr>
                <th>Date</th>
                <th>Action</th>
                <th>Entité</th>
                <th>ID Entité</th>
                <th>Utilisateur</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td>{new Date(log.date).toLocaleString()}</td>
                  <td>
                    <span className="reference-produit" style={{ background: '#e2e8f0', color: '#0f172a' }}>
                      {log.action}
                    </span>
                  </td>
                  <td><strong>{log.entite}</strong></td>
                  <td>{log.entiteId ?? '-'}</td>
                  <td>{log.utilisateur?.nom || log.utilisateur?.email || `Utilisateur #${log.utilisateur?.id || '-'}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
