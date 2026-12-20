# Maquettes Figma

Chaque étape des maquettes est un script. Vous le collez dans **Scripter**, un plugin Figma gratuit, et il dessine sa partie en quelques secondes. Un compte Figma gratuit suffit.

## Avant la première étape

1. Dans Figma, créez un nouveau fichier de design et donnez-lui le nom écrit en haut de `figma.json` (`file`).
2. Laissez-le vide : l’étape 1 crée les pages.

## Lancer une étape

1. Ouvrez le fichier dans Figma, dans le navigateur ou dans l’application.
2. Lancez Scripter : appuyez sur Ctrl + K (⌘ + K sur Mac), tapez « Scripter » et choisissez le plugin. S’il n’apparaît pas, ouvrez [sa page](https://www.figma.com/community/plugin/757836922707087381) et ouvrez-le dans votre fichier.
3. Effacez le code d’exemple de Scripter (Ctrl + A, puis Suppr).
4. Ouvrez le fichier de l’étape dans le dossier `scripts/`, copiez **tout son contenu** et collez-le dans Scripter.
5. Cliquez sur ▶ et attendez le message en bas de l’écran :
   - « Terminé. … » : Figma vous montre ce qui vient d’être créé ;
   - un message rouge qui commence par « Erreur » : le script a effacé tout ce qu’il avait commencé. Copiez le message et envoyez-le à votre agent.
6. Faites une capture du résultat et envoyez-la à votre agent. Il ne voit pas votre fichier Figma.

Si Scripter affiche une barre jaune ou rouge qui parle d’un « unexpected token », le collage est sans doute incomplet ou abîmé : rien n’a été lancé. Videz l’éditeur, recopiez le fichier en entier et collez-le une seule fois.

Vous pouvez relancer une étape : elle dit qu’elle est déjà faite et ne change rien.

Si Scripter s’ouvre sur « Le délai d’attente est dépassé », votre réseau n’arrive pas à joindre `scripter.rsms.me`, d’où vient la fenêtre du plugin. Votre fichier n’a rien : essayez un autre réseau ou un VPN, puis rouvrez Scripter.

## Les étapes

Lancez-les dans cet ordre. Chacune a besoin des précédentes.

<!-- steps -->
<!-- /steps -->

## Si vous modifiez quelque chose à la main

C’est permis. Dites à votre agent ce que vous avez changé : les scripts suivants n’y toucheront pas. Prenez vos couleurs dans la collection « Couleurs » et servez-vous des styles de texte, pour que le fichier reste cohérent.
