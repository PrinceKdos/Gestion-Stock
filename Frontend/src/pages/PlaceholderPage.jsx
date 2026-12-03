import { ChartNoAxesCombined, ClipboardList, Users, Settings } from 'lucide-react'

export default function PlaceholderPage({ page, utilisateur }) {
  return (
    <section className="carte page-en-construction">
      <div className="page-construction-icone">
        {page === 'Rapports' && <ChartNoAxesCombined size={30} />}
        {page === 'Journal d’activité' && <ClipboardList size={30} />}
        {page === 'Utilisateurs' && <Users size={30} />}
        {page === 'Paramètres' && <Settings size={30} />}
      </div>

      <h2>{page}</h2>
      <p>Cette section sera connectée à l’API dans la prochaine étape du développement.</p>

      {page === 'Utilisateurs' && utilisateur?.role !== 'ADMIN' && (
        <p className="note-information">La gestion des utilisateurs est réservée au Service Admin.</p>
      )}
    </section>
  )
}
