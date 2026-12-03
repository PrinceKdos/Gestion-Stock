-- ============================================================
-- Application de gestion de stock - Script MySQL (MLDr)
-- Nécessite MySQL 8.0.16+ (pour les contraintes CHECK)
-- ============================================================

CREATE DATABASE IF NOT EXISTS gestion_stock
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gestion_stock;

-- ------------------------------------------------------------
-- UTILISATEUR : une seule table pour les 3 rôles
-- ------------------------------------------------------------
CREATE TABLE utilisateur (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom               VARCHAR(100) NOT NULL,
  email             VARCHAR(150) NOT NULL,
  mot_de_passe_hash VARCHAR(255) NOT NULL,          -- jamais le mot de passe en clair
  role              ENUM('ADMIN', 'GERANT', 'PROPRIETAIRE') NOT NULL,
  actif             BOOLEAN NOT NULL DEFAULT TRUE,  -- désactiver au lieu de supprimer
  date_creation     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_utilisateur_email (email)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- CATEGORIE
-- ------------------------------------------------------------
CREATE TABLE categorie (
  id  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categorie_nom (nom)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- PRODUIT
-- ------------------------------------------------------------
CREATE TABLE produit (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference      VARCHAR(50)  NOT NULL,
  nom            VARCHAR(150) NOT NULL,
  prix           DECIMAL(10,2) NOT NULL,
  quantite_stock INT NOT NULL DEFAULT 0,
  seuil_alerte   INT NOT NULL DEFAULT 0,
  categorie_id   INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_produit_reference (reference),
  CONSTRAINT chk_produit_prix   CHECK (prix >= 0),
  CONSTRAINT chk_produit_stock  CHECK (quantite_stock >= 0),   -- RG6 : pas de stock négatif
  CONSTRAINT chk_produit_seuil  CHECK (seuil_alerte >= 0),
  CONSTRAINT fk_produit_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorie (id)
    ON DELETE RESTRICT                                          -- RG4 : pas de suppression si produits
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- MOUVEMENT_STOCK : entrées et sorties (jamais modifié ni supprimé)
-- ------------------------------------------------------------
CREATE TABLE mouvement_stock (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  type           ENUM('ENTREE', 'SORTIE') NOT NULL,
  quantite       INT NOT NULL,
  prix_unitaire  DECIMAL(10,2) NOT NULL,                       -- prix au moment du mouvement
  date           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  motif          VARCHAR(255) NULL,
  produit_id     INT UNSIGNED NOT NULL,
  utilisateur_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT chk_mouvement_quantite CHECK (quantite > 0),      -- RG5
  CONSTRAINT chk_mouvement_prix     CHECK (prix_unitaire >= 0),
  CONSTRAINT fk_mouvement_produit
    FOREIGN KEY (produit_id) REFERENCES produit (id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_mouvement_utilisateur
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id)
    ON DELETE RESTRICT,
  KEY idx_mouvement_produit_date (produit_id, date)            -- rapports et historique
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- ALERTE : créée quand stock <= seuil, clôturée quand il remonte
-- ------------------------------------------------------------
CREATE TABLE alerte (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  date       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  traitee    BOOLEAN NOT NULL DEFAULT FALSE,
  produit_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_alerte_produit
    FOREIGN KEY (produit_id) REFERENCES produit (id)
    ON DELETE RESTRICT,
  KEY idx_alerte_produit (produit_id, traitee)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- LOG : journal d'audit (écriture seule, visible par le Propriétaire)
-- entite_id : pas de FK, il peut pointer vers plusieurs tables
-- ------------------------------------------------------------
CREATE TABLE log (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  action         VARCHAR(50)  NOT NULL,   -- CONNEXION, CREATION, MODIFICATION, SUPPRESSION, ENTREE_STOCK, SORTIE_STOCK
  entite         VARCHAR(50)  NOT NULL,   -- PRODUIT, CATEGORIE, UTILISATEUR...
  entite_id      INT UNSIGNED NULL,
  details        TEXT NULL,               -- jamais de mot de passe ni donnée sensible
  date           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  utilisateur_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_log_utilisateur
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateur (id)
    ON DELETE RESTRICT,
  KEY idx_log_date (date)
) ENGINE=InnoDB;
