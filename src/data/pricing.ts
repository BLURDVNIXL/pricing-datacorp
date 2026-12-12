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
    }
  | {
      id: string;
      name: string;
      type: 'toggle';
      unitPrice: number;
      expressDelivery?: string;
    }
  | {
      id: string;
      name: string;
      type: 'choice';
      choices: readonly [number, number];
      note: string;
    };

export const CONFIG = {
  brandName: 'DATA CORPORATION — Solutions Web Campus (INP-HB)',
  shortBrand: 'DATA CORP.',
  // PLACEHOLDER : remplacer par votre numéro WhatsApp au format international sans "+" ni espaces (ex. "2250778780255")
  whatsappPhone: '225XXXXXXXXXX',
  // PLACEHOLDER : numéro affiché à l'écran dans le footer
  whatsappFormatted: '+225 XX XX XX XX XX',
  depositRate: 0.5,
  footerText: 'Hébergement inclus • Acompte 50 % à la commande • Paiement Wave / Orange Money',
} as const;

export const PACKS: readonly PackItem[] = [
  {
    id: 'basic',
    name: 'BASIC',
    price: 7000,
    delivery: '3 à 4 jours',
    features: [
      '1 page vitrine simple',
      'Présentation & infos clés',
      'Bouton WhatsApp direct',
      'Design adapté mobile',
      'Livraison : 3 à 4 jours',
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
      'Catalogue articles / menus + panier',
      'Affichage des infos de paiement Wave / Orange Money',
      'Enregistrement automatique des commandes',
      'Livraison : 4 à 5 jours',
    ],
  },
  {
    id: 'ultra',
    name: 'ULTRA',
    price: 35000,
    delivery: '7 jours',
    features: [
      'Tout le Pack Pro inclus',
      'Site complet multi-pages',
      'Espace admin dédié (prix, produits, statuts de commandes)',
      '2 affiches + 1 vidéo teaser WhatsApp offertes',
      'Livraison : 7 jours • Support prioritaire',
    ],
  },
];

export const OPTIONS: readonly OptionItem[] = [
  {
    id: 'extra-page',
    name: 'Page supplémentaire',
    type: 'quantity',
    unitPrice: 3000,
  },
  {
    id: 'extra-section',
    name: 'Section supplémentaire (galerie, FAQ, compte à rebours…)',
    type: 'quantity',
    unitPrice: 2000,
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
    type: 'toggle',
    unitPrice: 2500,
  },
  {
    id: 'teaser',
    name: 'Vidéo teaser (15–30 sec)',
    type: 'toggle',
    unitPrice: 5000,
  },
  {
    id: 'advanced',
    name: 'Fonctionnalité avancée / Export Excel',
    type: 'choice',
    choices: [5000, 10000],
    note: 'à confirmer',
  },
];
