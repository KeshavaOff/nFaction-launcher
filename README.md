# nFaction Launcher

1. Mets l'IP de ton serveur dans `config.json`.
2. Envoie le contenu de ce dossier sur GitHub (avec `.github/workflows/build.yml`).
3. Onglet **Actions** : attends la coche verte, puis télécharge l'artefact (le .exe est dedans).

En local (Node.js 22) : `npm install` puis `npm start`.

## Mods
Dans `config.json`, mets dans `manifest` l'URL d'un JSON :
`{"mods":[{"name":"mod.jar","url":"https://...","sha1":"..."}]}`
Tout fichier de `mods/` absent de la liste est supprimé.
Empreinte d'un fichier : `certutil -hashfile mod.jar SHA1`.
