import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  Package,
  Tags,
  ArrowLeftRight,
  TriangleAlert,
  ChartNoAxesCombined,
  ClipboardList,
  Users,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  LogOut,
} from 'lucide-react'
import api from './services/api'
import { lireUtilisateur } from './utils'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Categories from './pages/Categories'
import Movements from './pages/Movements'
import Alerts from './pages/Alerts'
import PlaceholderPage from './pages/PlaceholderPage'
import ReportsPage from './pages/ReportsPage'
import LogsPage from './pages/LogsPage'
import UsersManagement from './pages/UsersManagement'
import './App.css'

const navigation = [
  { nom: 'Vue générale', icone: LayoutDashboard },
  { nom: 'Produits', icone: Package },
  { nom: 'Catégories', icone: Tags },
  { nom: 'Mouvements', icone: ArrowLeftRight },
  { nom: 'Alertes de stock', icone: TriangleAlert },
  { nom: 'Rapports', icone: ChartNoAxesCombined },
  { nom: 'Journal d’activité', icone: ClipboardList },
  { nom: 'Utilisateurs', icone: Users },
]

function App() {
  const [page, setPage] = useState(() => (lireUtilisateur()?.role === 'ADMIN' ? 'Utilisateurs' : 'Vue générale'))
  const [recherche, setRecherche] = useState('')
  const [menuOuvert, setMenuOuvert] = useState(false)

  // Authentification
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [utilisateur, setUtilisateur] = useState(lireUtilisateur)

  // Données
  const [produits, setProduits] = useState([])
  const [chargementProduits, setChargementProduits] = useState(false)
  const [erreurProduits, setErreurProduits] = useState('')

  const [categories, setCategories] = useState([])
  const [chargementCategories, setChargementCategories] = useState(false)

  const [mouvements, setMouvements] = useState([])
  const [chargementMouvements, setChargementMouvements] = useState(false)

  const [notification, setNotification] = useState('')

  // Filtrage du menu selon le rôle
  const role = utilisateur?.role || 'GERANT'
  const navigationFiltree = navigation.filter(item => {
    if (role === 'GERANT') {
      return ['Vue générale', 'Produits', 'Catégories', 'Mouvements', 'Alertes de stock'].includes(item.nom)
    }
    if (role === 'PROPRIETAIRE') {
      return ['Vue générale', 'Produits', 'Catégories', 'Mouvements', 'Alertes de stock', 'Rapports', 'Journal d’activité'].includes(item.nom)
    }
    if (role === 'ADMIN') {
      return ['Utilisateurs'].includes(item.nom)
    }
    return true
  })

  const deconnecter = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('utilisateur')
    setToken(null)
    setUtilisateur(null)
    setProduits([])
    setCategories([])
    setMouvements([])
    setPage('Vue générale')
    setMenuOuvert(false)
  }

  const chargerProduits = async () => {
    setChargementProduits(true)
    setErreurProduits('')
    try {
      const reponse = await api.get('/products')
      const donnees = Array.isArray(reponse.data) ? reponse.data : reponse.data?.data || []
      const produitsFormates = donnees.map((p) => ({
        id: p.id,
        reference: p.reference,
        nom: p.nom,
        categorie: p.categorie?.nom || 'Sans catégorie',
        categorieId: p.categorie?.id || '',
        stock: Number(p.quantiteStock ?? 0),
        seuil: Number(p.seuilAlerte ?? 0),
        prix: Number(p.prix ?? 0),
        enAlerte: Boolean(p.enAlerte),
      }))
      setProduits(produitsFormates)
    } catch (erreur) {
      if (erreur.response?.status === 401) {
        deconnecter()
      } else {
        setErreurProduits(erreur.response?.data?.message || 'Erreur lors du chargement des produits.')
      }
    } finally {
      setChargementProduits(false)
    }
  }

  const chargerCategories = async () => {
    setChargementCategories(true)
    try {
      const res = await api.get('/categories')
      setCategories(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setChargementCategories(false)
    }
  }

  const chargerMouvements = async () => {
    setChargementMouvements(true)
    try {
      const res = await api.get('/stock/mouvements')
      setMouvements(res.data?.data || res.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setChargementMouvements(false)
    }
  }

  const chargerTout = () => {
    chargerProduits()
    chargerCategories()
    chargerMouvements()
  }

  useEffect(() => {
    if (token) {
      chargerTout()
    }
  }, [token])

  const produitsFiltres = produits.filter((produit) => {
    const terme = recherche.toLowerCase().trim()
    return (
      produit.nom?.toLowerCase().includes(terme) ||
      produit.reference?.toLowerCase().includes(terme) ||
      produit.categorie?.toLowerCase().includes(terme)
    )
  })

  const nombreAlertes = produits.filter(
    (produit) => produit.enAlerte || produit.stock <= produit.seuil,
  ).length

  const valeurStock = produits.reduce(
    (total, produit) => total + produit.stock * produit.prix,
    0,
  )

  const ouvrirPage = (nom) => {
    setPage(nom)
    setMenuOuvert(false)
    setRecherche('')
  }

  if (!token) {
    return (
      <Login
        onLogin={(nouveauToken, nouvelUtilisateur) => {
          setToken(nouveauToken)
          setUtilisateur(nouvelUtilisateur || null)
          setPage(nouvelUtilisateur?.role === 'ADMIN' ? 'Utilisateurs' : 'Vue générale')
        }}
      />
    )
  }

  return (
    <div className="application">
      {menuOuvert && (
        <button
          className="fond-menu-mobile"
          aria-label="Fermer le menu"
          onClick={() => setMenuOuvert(false)}
        />
      )}

      <aside className={`sidebar ${menuOuvert ? 'sidebar-ouverte' : ''}`}>
        <div className="sidebar-entete">
          <div className="logo">
            <Package size={25} />
          </div>

          <div className="logo-texte">
            <h2>StockFlow</h2>
            <p>Gestion de stock</p>
          </div>

          <button
            className="fermer-menu"
            onClick={() => setMenuOuvert(false)}
            aria-label="Fermer le menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section-titre">MENU PRINCIPAL</div>

        <nav className="navigation">
          {navigationFiltree.map(({ nom, icone: Icone }) => (
            <button
              key={nom}
              className={`navigation-item ${page === nom ? 'actif' : ''}`}
              onClick={() => ouvrirPage(nom)}
            >
              <Icone size={19} />
              <span>{nom}</span>

              {nom === 'Alertes de stock' && nombreAlertes > 0 && (
                <span className="badge-alerte">{nombreAlertes}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bas">
          <button
            className="navigation-item"
            onClick={() => ouvrirPage('Paramètres')}
          >
            <Settings size={19} />
            <span>Paramètres</span>
          </button>

          <div className="profil-utilisateur">
            <div className="avatar">
              {(utilisateur?.nom || utilisateur?.email || 'U')
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="profil-infos">
              <strong>{utilisateur?.nom || 'Utilisateur'}</strong>
              <span>{utilisateur?.role || 'Compte connecté'}</span>
            </div>

            <button
              className="bouton-deconnexion"
              onClick={deconnecter}
              title="Se déconnecter"
              aria-label="Se déconnecter"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <main className="contenu-principal">
        <header className="barre-haute">
          <div className="barre-titre">
            <button
              className="ouvrir-menu"
              onClick={() => setMenuOuvert(true)}
              aria-label="Ouvrir le menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1>{page}</h1>
              <p>Bienvenue dans ton espace de gestion.</p>
            </div>
          </div>

          <div className="barre-actions">
            <div className="recherche-globale">
              <Search size={18} />
              <input
                type="search"
                placeholder="Rechercher un produit..."
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                aria-label="Rechercher un produit"
              />
            </div>

            <button
              className="bouton-notification"
              onClick={() => ouvrirPage('Alertes de stock')}
              title="Consulter les alertes"
              aria-label="Consulter les alertes"
            >
              <Bell size={19} />
              {nombreAlertes > 0 && <span />}
            </button>
          </div>
        </header>

        <div className="page-contenu">
          {notification && (
            <div className="message-info">
              {notification}
              <button onClick={() => setNotification('')} aria-label="Fermer">
                <X size={16} />
              </button>
            </div>
          )}

          {page === 'Vue générale' && (
            <Dashboard
              produits={produitsFiltres}
              nombreAlertes={nombreAlertes}
              valeurStock={valeurStock}
              categories={categories}
              chargerTout={chargerTout}
              chargement={chargementProduits}
              erreur={erreurProduits}
              ouvrirPage={ouvrirPage}
            />
          )}

          {page === 'Produits' && (
            <Products
              produits={produitsFiltres}
              categories={categories}
              chargement={chargementProduits}
              chargerProduits={chargerProduits}
              setNotification={setNotification}
            />
          )}

          {page === 'Catégories' && (
            <Categories
              categories={categories}
              chargement={chargementCategories}
              chargerCategories={chargerCategories}
              setNotification={setNotification}
            />
          )}

          {page === 'Mouvements' && (
            <Movements
              mouvements={mouvements}
              produits={produits}
              chargement={chargementMouvements}
              chargerMouvements={chargerMouvements}
              chargerProduits={chargerProduits}
              setNotification={setNotification}
            />
          )}

          {page === 'Alertes de stock' && (
            <Alerts produits={produits} nombreAlertes={nombreAlertes} />
          )}

          {page === 'Utilisateurs' && (
            <UsersManagement utilisateur={utilisateur} setNotification={setNotification} />
          )}

          {page === 'Rapports' && (
            <ReportsPage />
          )}

          {page === 'Journal d’activité' && (
            <LogsPage />
          )}

          {page !== 'Vue générale' &&
            page !== 'Produits' &&
            page !== 'Catégories' &&
            page !== 'Mouvements' &&
            page !== 'Alertes de stock' &&
            page !== 'Utilisateurs' &&
            page !== 'Rapports' &&
            page !== 'Journal d’activité' && (
              <PlaceholderPage page={page} utilisateur={utilisateur} />
            )}
        </div>

        <footer className="pied-page">
          <span>StockFlow · Application de gestion de stock</span>
          <span>Connecté en tant que {utilisateur?.role || 'Utilisateur'}</span>
        </footer>
      </main>
    </div>
  )
}

export default App
