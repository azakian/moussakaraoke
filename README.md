# Le Moussakaraoke

Fais deviner une chanson en chantant son air avec un seul mot, celui que la machine t'impose.

**Jouer : https://azakian.github.io/moussakaraoke/**

1. Le chanteur est seul à voir l'écran. Il appuie sur espace ou sur « Lancer ! ».
2. Il chante l'air de la chanson en remplaçant toutes les paroles par le mot.
3. Le premier qui trouve la chanson prend sa place.

## Ajouter une chanson ou un mot

Ajoute une ligne dans [`src/songs.ts`](src/songs.ts) ou [`src/words.ts`](src/words.ts). Un push sur `main` met le site à jour.

## Développer

```sh
npm install
npm run dev
npm test
```
