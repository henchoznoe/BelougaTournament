/**
 * File: lib/config/constants/admin.ts
 * Description: Admin UI constants — pagination sizes, display lengths, upload limits.
 * Author: Noé Henchoz
 * License: MIT
 * Copyright (c) 2026 Noé Henchoz
 */

/** Per-list pagination sizes for admin list views. */
export const ADMIN_PAGE_SIZES = {
  TOURNAMENTS: 10,
  REGISTRATIONS: 10,
  USERS: 20,
  SPONSORS: 8,
} as const

/** Number of characters to display for Toornament IDs in the admin UI. */
export const TOORNAMENT_ID_DISPLAY_LENGTH = 12

/** Maximum upload file sizes in bytes. */
export const MAX_ADMIN_UPLOAD_SIZE = 5 * 1024 * 1024 // 5 MB
export const MAX_TEAM_LOGO_SIZE = 2 * 1024 * 1024 // 2 MB

/** Maximum length for Twitch username. */
export const TWITCH_USERNAME_MAX_LENGTH = 25

/** Cookie holding the collapsed sidebar preference, read on the server so the admin shell renders at its saved width. */
export const ADMIN_MENU_COOKIE = 'belouga-admin-menu-collapsed'
