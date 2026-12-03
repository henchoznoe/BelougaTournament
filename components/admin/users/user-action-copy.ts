/**
 * File: components/admin/users/user-action-copy.ts
 * Description: Confirmation wording for user actions, shared by the users list menu and the user page.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

export type UserConfirmAction = 'promote' | 'demote' | 'delete' | 'unban'

interface UserActionCopy {
  title: string
  description: string
  consequences: string[]
  confirmLabel: string
  tone: 'default' | 'danger'
}

export const getUserActionCopy = (
  action: UserConfirmAction,
  name: string,
): UserActionCopy => {
  switch (action) {
    case 'promote':
      return {
        title: `Promouvoir ${name} admin ?`,
        description: `${name} obtient l'accès à l'administration.`,
        consequences: ['Ses sessions sont fermées : il devra se reconnecter.'],
        confirmLabel: 'Promouvoir admin',
        tone: 'default',
      }
    case 'demote':
      return {
        title: `Retirer le rôle admin de ${name} ?`,
        description: `${name} perd l'accès à l'administration.`,
        consequences: ['Ses sessions sont fermées : il devra se reconnecter.'],
        confirmLabel: 'Retirer le rôle admin',
        tone: 'default',
      }
    case 'delete':
      return {
        title: `Supprimer ${name} ?`,
        description:
          'Le compte est supprimé définitivement. Cette action est irréversible.',
        consequences: [
          'Ses inscriptions, ses équipes et son historique de paiements sont supprimés.',
          'Pour simplement l’empêcher de participer, bannissez-le plutôt.',
        ],
        confirmLabel: "Supprimer l'utilisateur",
        tone: 'danger',
      }
    default:
      return {
        title: `Lever le bannissement de ${name} ?`,
        description: `${name} peut de nouveau se connecter et s'inscrire aux tournois.`,
        consequences: [],
        confirmLabel: 'Lever le bannissement',
        tone: 'default',
      }
  }
}
