/**
 * File: lib/config/constants/form-sections.ts
 * Description: Tournament editor sections and their associated validation fields.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

export const TOURNAMENT_FORM_SECTIONS = [
  {
    id: 'general',
    label: 'Informations',
    hint: 'Le titre et la description affichés sur la page publique du tournoi.',
    fields: ['title', 'description', 'slug', 'status'],
  },
  {
    id: 'games',
    label: 'Jeux',
    hint: 'Les jeux joués pendant le tournoi. Au moins un est requis.',
    fields: ['games'],
  },
  {
    id: 'format',
    label: 'Format',
    hint: 'Solo ou équipes, nombre de places et options visibles par les joueurs.',
    fields: [
      'format',
      'teamSize',
      'maxTeams',
      'showRegistrants',
      'teamLogoEnabled',
    ],
  },
  {
    id: 'payment',
    label: "Frais d'inscription",
    hint: 'Gratuit ou payant, prix, remboursement et don. Ces réglages ne sont plus modifiables après la création du tournoi.',
    fields: [
      'registrationType',
      'entryFeeAmount',
      'entryFeeCurrency',
      'refundPolicyType',
      'refundDeadlineDays',
      'donationEnabled',
      'donationType',
      'donationFixedAmount',
      'donationMinAmount',
    ],
  },
  {
    id: 'dates',
    label: 'Dates',
    hint: "Les inscriptions sont ouvertes entre leur date d'ouverture et de fermeture, si le tournoi est publié.",
    fields: ['startDate', 'endDate', 'registrationOpen', 'registrationClose'],
  },
  {
    id: 'images',
    label: 'Images et stream',
    hint: 'La première image sert de visuel principal. Le stream remplace celui du site pour ce tournoi.',
    fields: ['imageUrls', 'streamUrl'],
  },
  {
    id: 'content',
    label: 'Règles et récompenses',
    hint: 'Affichés dans les onglets de la page publique du tournoi.',
    fields: ['rules', 'prize'],
  },
  {
    id: 'fields',
    label: 'Champs du formulaire',
    hint: "Questions posées aux joueurs à l'inscription (pseudo en jeu, rang…). Verrouillées une fois le tournoi publié avec des inscrits.",
    fields: ['fields'],
  },
  {
    id: 'stages',
    label: 'Phases Toornament',
    hint: 'Relie le tournoi à Toornament pour afficher les brackets et les résultats.',
    fields: ['toornamentId', 'toornamentStages'],
  },
] as const

export type TournamentFormSectionId =
  (typeof TOURNAMENT_FORM_SECTIONS)[number]['id']
