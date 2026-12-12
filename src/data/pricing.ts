/**
 * ============================================================================
 * CONFIGURATION CENTRALISÉE DES TARIFS — DATA CORPORATION
 * ============================================================================
 * Modifie uniquement les montants, libellés et le numéro WhatsApp ci-dessous
 * pour mettre à jour toute la page et les messages pré-remplis.
 * ============================================================================
 */

export interface PackItem {
  id: 'basic' | 'pro' | 'ultra';
  name: string;
  price: number;
  delivery: string;
  featured?: boolean;
  badge?: string;
  features: readonly string[];
}

export type OptionItem =
  | {
      id: string;
      name: string;
      type: 'quantity';
      unitPrice: number;
      max: number;
    }
  | {
      id: string;
      name: string;
      ultraName?: string;
      type: 'toggle';
      unitPrice: number;
      expressDelivery?: string;
    };

export const CONFIG = {
  brandName: 'DATA CORPORATION — Solutions Web Campus (INP-HB)',
  shortBrand: 'DATA CORP.',
  whatsappPhone: '2250170143777',
  whatsappFormatted: '+225 01 70 14 37 77',
  depositRate: 0.5,
  footerText:
    'Hébergement inclus (sous-domaine gratuit) · Acompte 50 % à la commande · Paiement Wave / Orange Money',
} as const;

export const PACKS: readonly PackItem[] = [
  {
    id: 'basic',
    name: 'BASIC',
    price: 7000,
    delivery: '2 à 3 jours',
    features: [
      '1 page vitrine simple (présentation & infos clés)',
      'Lien prêt à partager (hébergement inclus)',
      'Bouton WhatsApp direct',
      'Design adapté mobile',
      'Livraison : 2 à 3 jours',
    ],
  },
  {
    id: 'pro',
    name: 'PRO',
    price: 18000,
    delivery: '4 à 5 jours',
    featured: true,
    badge: 'Recommandé',
    features: [
      'Mini-app de gestion de commandes ou d’inscriptions',
      'Catalogue jusqu’à 20 articles / menus + panier',
      'Paiement Wave / Orange Money (lien direct ou numéro)',
      'Suivi automatique des commandes (Google Sheets + WhatsApp)',
      'Livraison : 4 à 5 jours',
    ],
  },
  {
    id: 'ultra',
    name: 'ULTRA',
    price: 35000,
    delivery: '7 à 10 jours',
    features: [
      'Tout le Pack Pro inclus',
      'Site multi-pages (jusqu’à 5 pages)',
      'Espace admin dédié (prix, produits, statuts de commandes)',
      '2 affiches + 1 vidéo teaser WhatsApp offertes',
      'Livraison : 7 à 10 jours • Support prioritaire (30 jours)',
    ],
  },
];

export const OPTIONS: readonly OptionItem[] = [
  {
    id: 'extra-page',
    name: 'Page supplémentaire',
    type: 'quantity',
    unitPrice: 3000,
    max: 10,
  },
  {
    id: 'extra-section',
    name: 'Section supplémentaire (galerie, FAQ, compte à rebours…)',
    type: 'quantity',
    unitPrice: 2000,
    max: 10,
  },
  {
    id: 'express',
    name: 'Livraison express (48h)',
    type: 'toggle',
    unitPrice: 5000,
    expressDelivery: '48h',
  },
  {
    id: 'affiche',
    name: 'Affiche promo',
    ultraName: 'Affiche promo supplémentaire',
    type: 'toggle',
    unitPrice: 2500,
  },
  {
    id: 'teaser',
    name: 'Vidéo teaser (15–30 sec)',
    ultraName: 'Vidéo teaser supplémentaire',
    type: 'toggle',
    unitPrice: 5000,
  },
];
