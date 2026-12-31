# Le Moussakaraoke

Fais deviner une chanson en chantant son air avec un seul mot, celui que la machine t'impose.

**Jouer : https://azakian.github.io/moussakaraoke/**

1. Le chanteur est seul à voir l'écran. Il appuie sur espace ou sur « Lancer ! ».
2. Il chante l'air de la chanson en remplaçant toutes les paroles par le mot.
3. Le premier qui trouve la chanson prend sa place.

## Jouer au chrono

Choisis 30, 60 ou 90 secondes, ou « Sans chrono » pour jouer comme ci-dessus.

1. Le chanteur enchaîne les chansons : espace ou « Trouvé ! » quand le public a deviné, P ou « Passer » pour changer.
2. Le chrono s'arrête pendant chaque tirage.
3. À la fin du temps, les chansons trouvées s'ajoutent au total de l'équipe du chanteur. Passe l'écran à l'autre équipe : les 🍆 Aubergines et les 🐔 Poulets chantent à tour de rôle.
4. « Terminer la partie » annonce l'équipe gagnante et remet les scores à zéro. Pour être équitable, arrête quand les deux équipes ont chanté autant de fois.

## Ajouter une chanson ou un mot

Ajoute une ligne dans [`src/songs.ts`](src/songs.ts) ou [`src/words.ts`](src/words.ts). Un push sur `main` met le site à jour.

## Développer

```sh
npm install
npm run dev
npm test
```
