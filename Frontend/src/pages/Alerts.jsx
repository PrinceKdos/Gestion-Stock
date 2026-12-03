import { TriangleAlert } from 'lucide-react'

export default function Alerts({ produits, nombreAlertes }) {
  const alertesProduits = produits.filter((p) => p.enAlerte || p.stock <= p.seuil)

  return (
    <section className="carte tableau-carte">
      <div className="carte-entete">
        <div>
          <h2>Alertes de stock</h2>
          <p>Produits dont la quantité atteint le seuil d’alerte.</p>
        </div>
        <span className="badge-alerte-grand">{nombreAlertes} alerte(s)</span>
      </div>

      {alertesProduits.length === 0 ? (
        <div className="etat-vide">
          <TriangleAlert size={36} />
          <h3>Aucune alerte</h3>
          <p>Tous les produits ont un stock supérieur au seuil.</p>
        </div>
      ) : (
        <div className="tableau-conteneur">
          <table className="tableau-produits">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Produit</th>
                <th>Stock actuel</th>
                <th>Seuil d’alerte</th>
                <th>Catégorie</th>
              </tr>
            </thead>
            <tbody>
              {alertesProduits.map((produit) => (
                <tr key={produit.id ?? produit.reference}>
                  <td>{produit.reference}</td>
                  <td>
                    <strong>{produit.nom}</strong>
                  </td>
                  <td>
                    <span className="quantite-basse">{produit.stock}</span>
                  </td>
                  <td>{produit.seuil}</td>
                  <td>{produit.categorie}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
