# Yuzu Shield - Extension employé Odysway

Une mini extension Chrome/Firefox qui permet aux employés Odysway d'activer un
cookie `odysway_employee_optout` pour ne pas polluer les analytics (GA, Algolia, etc.).

## Ce que ça fait
- Un popup avec un interrupteur pour activer/désactiver le mode employé.
- Pose/retire le cookie `odysway_employee_optout=1` sur `odysway.com` (et `localhost:3000` en dev Nuxt).
- Un badge ON/OFF sur l'icône pour connaître l'état d'un coup d'œil.

## Installation (mode développeur)
1) Ouvre la page des extensions de ton navigateur :
   - Chrome/Edge : `chrome://extensions`
   - Firefox (MV3) : `about:debugging#/runtime/this-firefox`
2) Active le *Mode développeur*.
3) Clique sur *Load unpacked* (Chrome) ou *Load Temporary Add-on* (Firefox) et sélectionne le dossier `extension` de ce repo.

## Utilisation
- Clique sur l'icône Yuzu Shield et actionne l'interrupteur. ON crée le cookie, OFF le supprime.
- Détails du cookie : `name=odysway_employee_optout`, `value=1`, `domain=.odysway.com`, `path=/`, `sameSite=lax`, `secure=true` (HTTPS).
- Le badge sur l'icône affiche `ON`/`OFF`.

## Intégration Nuxt 4
Exemple : ignorer l'initialisation des trackers quand le cookie est présent.

```ts
// plugins/analytics.client.ts
export default defineNuxtPlugin(() => {
  const cookie = useCookie('odysway_employee_optout')
  const isEmployee = cookie.value === '1'

  if (isEmployee) {
    return // on sort et on ne démarre pas GA/Algolia/etc.
  }

  // initialisation des trackers ici
})
```

## Packaging interne
- Zippe le contenu du dossier `extension` pour le distribuer aux équipes.
- Signature Firefox (optionnelle) : uploader l'archive sur addons.mozilla.org Developer Hub en réutilisant l'ID `employee-mode@odysway.com` dans `manifest.json`.
