## [1.12.11](https://github.com/henchoznoe/BelougaTournament/compare/v1.12.10...v1.12.11) (2026-12-03)


### Bug Fixes

* **admin:** finish admin UI/UX overhaul and stop rate-limit logouts ([bc0b097](https://github.com/henchoznoe/BelougaTournament/commit/bc0b097988344f9e744a4cfcdc6072b549bc8fc2))

## [1.12.10](https://github.com/henchoznoe/BelougaTournament/compare/v1.12.9...v1.12.10) (2026-12-02)


### Bug Fixes

* **cache:** read fresh data on every request instead of tag-invalidated caches ([ca160a4](https://github.com/henchoznoe/BelougaTournament/commit/ca160a4c30d63b8a093f280a18fa9a6aba47e6f9))
* **deps:** upgrade next to 16.4.6 for security advisories ([33c68a1](https://github.com/henchoznoe/BelougaTournament/commit/33c68a1e2635f178a3a791fd0cd8137626cf6655))

## [1.12.9](https://github.com/henchoznoe/BelougaTournament/compare/v1.12.8...v1.12.9) (2026-11-23)


### Bug Fixes

* **cache:** render admin dashboard data after request boundary ([7a5c848](https://github.com/henchoznoe/BelougaTournament/commit/7a5c848d3ef93d39cf2d2be0c000523304069a19))

## [1.12.8](https://github.com/henchoznoe/BelougaTournament/compare/v1.12.7...v1.12.8) (2026-11-16)


### Bug Fixes

* **auth:** initialize display name before Discord account creation ([813a6bb](https://github.com/henchoznoe/BelougaTournament/commit/813a6bbc27b68eb6590aa693849b9a935c0a17cf))
* **cache:** invalidate tournament and admin data after mutations ([1a85515](https://github.com/henchoznoe/BelougaTournament/commit/1a85515f6a1effa7201097fbf60dda8f800cb53a))

## [1.12.7](https://github.com/henchoznoe/BelougaTournament/compare/v1.12.6...v1.12.7) (2026-11-07)


### Bug Fixes

* **tournaments:** refresh upcoming events and clear stale payment feedback ([f33de6e](https://github.com/henchoznoe/BelougaTournament/commit/f33de6e9df64b923a8a7df88f3c07dd9ba8cc83a))

## [1.12.6](https://github.com/henchoznoe/BelougaTournament/compare/v1.12.5...v1.12.6) (2026-10-30)


### Bug Fixes

* **tournaments:** refresh public pages after tournament updates ([a74ec3b](https://github.com/henchoznoe/BelougaTournament/commit/a74ec3b21dbc5925f16a24252c67c9d6bdec857b))
* **tournaments:** restore fresh public pages on Vercel ([757b7b5](https://github.com/henchoznoe/BelougaTournament/commit/757b7b5764399eeecc5ecd87f0069bfc72639e84))
* **vercel:** enable ESM interop for server rendering ([2116074](https://github.com/henchoznoe/BelougaTournament/commit/2116074d2e09e24fa6757857e8c17d38b5927811))

## [1.12.5](https://github.com/henchoznoe/BelougaTournament/compare/v1.12.4...v1.12.5) (2026-10-29)


### Bug Fixes

* **auth:** migrate preview database and surface OAuth failures ([9cbb9c9](https://github.com/henchoznoe/BelougaTournament/commit/9cbb9c94a65fa79eb3f6500f6fcb0f1b10ec639c))
* support Vercel build artifacts and Better Auth schema ([15fc326](https://github.com/henchoznoe/BelougaTournament/commit/15fc326bddb9d5c8787a56e99b4bd0c4509d5ba2))

## [1.12.4](https://github.com/henchoznoe/BelougaTournament/compare/v1.12.3...v1.12.4) (2026-09-16)


### Bug Fixes

* update discord login ([e0f7355](https://github.com/henchoznoe/BelougaTournament/commit/e0f7355ef6914b634bda2ce5eaa90ce484c33679))

## [1.12.3](https://github.com/henchoznoe/BelougaTournament/compare/v1.12.2...v1.12.3) (2026-08-23)


### Bug Fixes

* **auth:** restore Discord OAuth compatibility ([15d2a30](https://github.com/henchoznoe/BelougaTournament/commit/15d2a3048fa83c6ac12c9e0887be4905a57b3b69))

## [1.12.2](https://github.com/henchoznoe/BelougaTournament/compare/v1.12.1...v1.12.2) (2026-08-23)


### Bug Fixes

* **deps:** override vulnerable nanoid version ([f6f6ee4](https://github.com/henchoznoe/BelougaTournament/commit/f6f6ee44a99ebad9d3a6831f9c6c2dd29967ffa0))
* preserve jsdom assets in Vercel builds ([885b81b](https://github.com/henchoznoe/BelougaTournament/commit/885b81b9ced7b7ef10996249ad0b811bda39c152))


### Performance Improvements

* optimize Vercel resource usage ([220faa7](https://github.com/henchoznoe/BelougaTournament/commit/220faa731dd17b0fb8d5f3afb10024db95ef3106))

## [1.12.1](https://github.com/henchoznoe/BelougaTournament/compare/v1.12.0...v1.12.1) (2026-06-27)


### Bug Fixes

* add comprehensive user action and payment event tracking using PostHog ([1db31c1](https://github.com/henchoznoe/BelougaTournament/commit/1db31c12d511df902648ca6074e58ecc3b3665aa))

# [1.12.0](https://github.com/henchoznoe/BelougaTournament/compare/v1.11.0...v1.12.0) (2026-06-27)


### Features

* integrate PostHog for user analytics, session recording, and client/server-side error tracking ([584753a](https://github.com/henchoznoe/BelougaTournament/commit/584753aa281484eff9edef75bf763325b36bfe65))

# [1.11.0](https://github.com/henchoznoe/BelougaTournament/compare/v1.10.0...v1.11.0) (2026-06-27)


### Features

* standardize design system tokens and implement utility for tournament countdowns ([bcbfc6d](https://github.com/henchoznoe/BelougaTournament/commit/bcbfc6d4f24327c86b0b738229378199e4069772))

# [1.10.0](https://github.com/henchoznoe/BelougaTournament/compare/v1.9.0...v1.10.0) (2026-06-26)


### Bug Fixes

* standardize all date formatting to Europe/Zurich timezone using Intl.DateTimeFormat ([4925b7f](https://github.com/henchoznoe/BelougaTournament/commit/4925b7f8f4176628df0749fca2da69528eabe053))


### Features

* add lastSeenAt field to User model and update on session activity ([e75412a](https://github.com/henchoznoe/BelougaTournament/commit/e75412ac2339cb32b184d0457ac62c50f4a8d451))

# [1.9.0](https://github.com/henchoznoe/BelougaTournament/compare/v1.8.0...v1.9.0) (2026-06-21)


### Features

* update financial dashboard to track and display forfeited entry fees separate from donations ([7ca844f](https://github.com/henchoznoe/BelougaTournament/commit/7ca844f006977414341e740f3e86e12a2f7d1430))

# [1.8.0](https://github.com/henchoznoe/BelougaTournament/compare/v1.7.4...v1.8.0) (2026-06-19)


### Features

* introduce TournamentImage component with ambient backdrop and update tournament displays ([81c6c4a](https://github.com/henchoznoe/BelougaTournament/commit/81c6c4a8106f51f0783de3dfaf9e5290cbc5301d))

## [1.7.4](https://github.com/henchoznoe/BelougaTournament/compare/v1.7.3...v1.7.4) (2026-05-15)


### Bug Fixes

* configure dependabot grouping and update dependencies ([a793080](https://github.com/henchoznoe/BelougaTournament/commit/a793080fb1e620ebff377bd3b01efc0af984aa59))

## [1.7.3](https://github.com/henchoznoe/BelougaTournament/compare/v1.7.2...v1.7.3) (2026-05-13)


### Bug Fixes

* update calendar and date-time-picker components for v10 ([2a0d32c](https://github.com/henchoznoe/BelougaTournament/commit/2a0d32ca5ec33ba61eb2eda136b4c7302f3d242b))

## [1.7.2](https://github.com/henchoznoe/BelougaTournament/compare/v1.7.1...v1.7.2) (2026-05-12)


### Bug Fixes

* relocate kysely dependency override from package.json to pnpm-workspace.yaml ([dcee4e2](https://github.com/henchoznoe/BelougaTournament/commit/dcee4e28fb13f525e274e3cec5416c86660f2c72))
* remove Sentry error monitoring and associated configuration files ([1163c26](https://github.com/henchoznoe/BelougaTournament/commit/1163c264e437ac98441832bcd6389c5b3cf8cd3b))

## [1.7.1](https://github.com/henchoznoe/BelougaTournament/compare/v1.7.0...v1.7.1) (2026-05-07)


### Bug Fixes

* disable text masking and media blocking in Sentry replay integration ([91b2b06](https://github.com/henchoznoe/BelougaTournament/commit/91b2b06defd44ea9b4589c32ad3ac1fbbcdc9d95))
* update Sentry enabled condition to use NODE_ENV across all configurations ([9a4cafd](https://github.com/henchoznoe/BelougaTournament/commit/9a4cafd1d60c228cfa4964b5fcf4f193adf9154a))

# [1.7.0](https://github.com/henchoznoe/BelougaTournament/compare/v1.6.0...v1.7.0) (2026-05-06)


### Features

* integrate Sentry for server-side and client-side error monitoring and performance tracing ([fc3f4a1](https://github.com/henchoznoe/BelougaTournament/commit/fc3f4a1cf6251133705552ca1a1194069be40716))

# [1.6.0](https://github.com/henchoznoe/BelougaTournament/compare/v1.5.0...v1.6.0) (2026-05-04)


### Features

* integrate commitlint with lefthook for commit message validation ([893a0c5](https://github.com/henchoznoe/BelougaTournament/commit/893a0c5b1168fdab5e63deb005c20db2422e87f4))

# [1.5.0](https://github.com/henchoznoe/BelougaTournament/compare/v1.4.4...v1.5.0) (2026-05-04)


### Features

* redesign tournament detail page with sidebar layout and Framer Motion hero gallery carousel ([057abef](https://github.com/henchoznoe/BelougaTournament/commit/057abefdfaff00eec77fbd3b9357ce382604dd7f))

## [1.4.4](https://github.com/henchoznoe/BelougaTournament/compare/v1.4.3...v1.4.4) (2026-05-01)


### Bug Fixes

* update dependabot config to rebase to avoid pnpm lock not up to date ([76b63c5](https://github.com/henchoznoe/BelougaTournament/commit/76b63c51488adee12d03360aa82ee96c49d1d8ab))

## [1.4.3](https://github.com/henchoznoe/BelougaTournament/compare/v1.4.2...v1.4.3) (2026-04-27)


### Bug Fixes

* remove caching logic from getPlayerProfileStatus service to avoid 404 ([e737056](https://github.com/henchoznoe/BelougaTournament/commit/e73705691ce8fed7c8f4b275e60c15d9e0e3fc0f))

## [1.4.2](https://github.com/henchoznoe/BelougaTournament/compare/v1.4.1...v1.4.2) (2026-04-26)


### Bug Fixes

* add comprehensive player page when their profile is private instead of 404 ([21ef7f2](https://github.com/henchoznoe/BelougaTournament/commit/21ef7f26acf44dcb970b373df5362605eb444b5f))
* add suppressHydrationWarning to body element to prevent checksum mismatch errors ([484622e](https://github.com/henchoznoe/BelougaTournament/commit/484622e5d8a8737087173a79fe82eb07b4cfc8f9))

## [1.4.1](https://github.com/henchoznoe/BelougaTournament/compare/v1.4.0...v1.4.1) (2026-04-26)


### Bug Fixes

* clear search debounce timer on component unmount to prevent memory leaks ([6efbf21](https://github.com/henchoznoe/BelougaTournament/commit/6efbf21f124b01e9ed30213dcc911b760b7a4f16))
* handle Prisma unique constraint errors in server actions ([c0c5cfc](https://github.com/henchoznoe/BelougaTournament/commit/c0c5cfc1b3bd25871e4072205e4fab4d52e62d37))
* invalidate profile cache ([fea6b47](https://github.com/henchoznoe/BelougaTournament/commit/fea6b476b74e4ad7432b53cc53a688c8ae6087be))

# [1.4.0](https://github.com/henchoznoe/BelougaTournament/compare/v1.3.0...v1.4.0) (2026-04-26)


### Features

* add players page and profile visibility toggles, and allow tournament organizers to configure registrant list display. ([3f0f934](https://github.com/henchoznoe/BelougaTournament/commit/3f0f934cf0f8b99f525fecf71320ad0b65fc3546))
* filter registration counts by confirmed status and display refund policy details on registration forms ([d2abde1](https://github.com/henchoznoe/BelougaTournament/commit/d2abde1db484e3937f19b32e6fc4c3eebb6ccf8f))

# [1.3.0](https://github.com/henchoznoe/BelougaTournament/compare/v1.2.0...v1.3.0) (2026-04-25)


### Bug Fixes

* centralize active tournament resolution logic to avoid hydration error ([3da576f](https://github.com/henchoznoe/BelougaTournament/commit/3da576f48dfaedeecff4708b6e2202bc85a69c2e))
* move PostHog initialization to provider and suppress ResizeObserver errors, ([195c945](https://github.com/henchoznoe/BelougaTournament/commit/195c945449d2a69bf4cad8a192be808882f494ee))


### Features

* implement calendar integration to allow adding tournament events via .ics file generation ([ea5e61d](https://github.com/henchoznoe/BelougaTournament/commit/ea5e61dec8752f9171820110dff00db4df5d874f))
* upgrade add-to-calendar component to a multi-service dropdown supporting Google, Outlook, and iCalendar formats ([8ea2fb3](https://github.com/henchoznoe/BelougaTournament/commit/8ea2fb3634d2cf7e2f9193fc13e86faab466f9bd))

# [1.2.0](https://github.com/henchoznoe/BelougaTournament/compare/v1.1.0...v1.2.0) (2026-04-25)


### Features

* implement contact form with email dispatch via Resend ([8b06271](https://github.com/henchoznoe/BelougaTournament/commit/8b062712cfc1c31b1b07d4e2488a36b7790d2778))
* setup semantic release pipeline and configure automated dependency updates ([557b228](https://github.com/henchoznoe/BelougaTournament/commit/557b2287cfe5f1d0c298aecae71b0426e2283166))
* update legal documentation to disclose technical service providers and tracking practices ([aa27b00](https://github.com/henchoznoe/BelougaTournament/commit/aa27b0035e960ffdf6dc009c42d6adcdfdda8d2f))
