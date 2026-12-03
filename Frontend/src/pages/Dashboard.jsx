import { Package, TrendingUp, TriangleAlert, Tags, RefreshCw } from 'lucide-react'
import { fcfa } from '../utils'

export default function Dashboard({ produits, nombreAlertes, valeurStock, categories, chargerTout, chargement, erreur, ouvrirPage }) {
  const produitsFiltres = produits.slice(0, 8)

  const stats = [
    {
      titre: 'Total des produits',
      valeur: produits.length,
      description: 'Produits enregistrés',
      icone: Package,
      couleur: 'bleu',
    },
    {
      titre: 'Valeur du stock',
      valeur: fcfa(valeurStock),
      description: 'Valeur estimée du stock',
      icone: TrendingUp,
      couleur: 'vert',
    },
    {
      titre: 'Alertes de stock',
      valeur: nombreAlertes,
      description: 'Produits à réapprovisionner',
      icone: TriangleAlert,
      couleur: 'orange',
    },
    {
      titre: 'Catégories',
      valeur: categories.length || new Set(produits.map((p) => p.categorie)).size,
      description: 'Catégories représentées',
      icone: Tags,
      couleur: 'violet',
    },
  ]

  return (
    <>
      <section className="bienvenue">
        <div>
          <h2>Vue d’ensemble du stock</h2>
          <p>Voici la situation actuelle de tes produits et de ton stock.</p>
        </div>

        <button
          className="bouton-secondaire"
          onClick={chargerTout}
          disabled={chargement}
        >
          <RefreshCw size={17} className={chargement ? 'rotation' : ''} />
          Actualiser
        </button>
      </section>

      {erreur && (
        <div className="message-erreur bloc-erreur" role="alert">
          <span>{erreur}</span>
          <button className="bouton-secondaire" onClick={chargerTout} disabled={chargement}>
            <RefreshCw size={16} />
            Réessayer
          </button>
        </div>
      )}

      <section className="grille-statistiques">
        {stats.map(({ titre, valeur, description, icone: Icone, couleur }) => (
          <article className="carte-statistique" key={titre}>
            <div className={`statistique-icone ${couleur}`}>
              <Icone size={22} />
            </div>

            <div className="statistique-texte">
              <p>{titre}</p>
              <h3>{valeur}</h3>
              <span>{description}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="carte tableau-carte">
        <div className="carte-entete">
          <div>
            <h2>Produits récents</h2>
            <p>{produits.length} produit(s) récupéré(s) depuis le serveur</p>
          </div>

          <button className="bouton-secondaire" onClick={() => ouvrirPage('Produits')}>
            Voir tous les produits
          </button>
        </div>

        {chargement && <p className="etat-chargement">Chargement des produits...</p>}

        {!chargement && produits.length === 0 && !erreur && (
          <div className="etat-vide">
            <Package size={36} />
            <h3>Aucun produit trouvé</h3>
            <p>Les produits enregistrés dans la base de données apparaîtront ici.</p>
          </div>
        )}

        {produits.length > 0 && (
          <div className="tableau-conteneur">
            <table className="tableau-produits">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Produit</th>
                  <th>Catégorie</th>
                  <th>Quantité</th>
                  <th>Prix unitaire</th>
                  <th>État</th>
                </tr>
              </thead>

              <tbody>
                {produitsFiltres.map((produit) => {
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
                      <td>
                        <span className={alerte ? 'quantite-basse' : ''}>{produit.stock}</span>
                        <span className="seuil-texte"> / seuil {produit.seuil}</span>
                      </td>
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

      {nombreAlertes > 0 && (
        <section className="section-alertes">
          <div className="alerte-illustration">
            <TriangleAlert size={22} />
          </div>
          <div>
            <h3>Attention : stock bas</h3>
            <p>{nombreAlertes} produit(s) ont atteint leur seuil d’alerte ou sont en dessous.</p>
          </div>
          <button className="bouton-secondaire" onClick={() => ouvrirPage('Alertes de stock')}>
            Voir les alertes
          </button>
        </section>
      )}
    </>
  )
}
