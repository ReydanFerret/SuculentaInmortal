# Suculenta Inmortal

[Español](README.md) · [English](README.en.md) · **Français** · [Italiano](README.it.md) · [Esperanto](README.eo.md) · [Interlingua](README.ia.md)

Application pour organiser l’entretien de vos succulentes. Disponible sur le Web, Android et Windows.

## Guide d’utilisation

[Ouvrir ou télécharger le guide en PDF](output/pdf/Manual_de_usuario_Suculenta_Inmortal.pdf). Il est disponible en espagnol et en anglais, avec des captures d’écran de la version web.

## Fonctionnalités

- Enregistrer vos plantes avec leur nom, espèce, emplacement, notes, photo, fréquences d’arrosage et de fertilisation et besoins en lumière.
- Consulter le calendrier d’arrosage et de fertilisation, noter les soins effectués et annuler le dernier groupe de soins d’une plante en cas d’erreur. Annuler un soin synchronisé nécessite une connexion.
- Rechercher par nom, espèce, emplacement ou notes (sans tenir compte des accents), filtrer et trier les plantes, et parcourir leur galerie datée en grand format.
- Tenir un journal de croissance avec texte et photos, et comparer deux dates côte à côte dès qu’il y a au moins deux photos.
- Noter la température et l’humidité de chaque plante. Le journal affiche des avis indicatifs (froid, chaleur, humidité élevée) d’après la dernière mesure et l’emplacement. Il ne consulte ni la météo ni des capteurs.
- Suivre les boutures avec jusqu’à 10 photos de progression, voir leur ancienneté, repérer les contrôles en retard, les filtrer, modifier la prochaine date de contrôle et indiquer si elles ont survécu au rempotage.
- Noter les parasites, maladies et traitements, avec photos d’évolution, filtres et suivis en retard.
- Identifier des plantes avec Pl@ntNet à l’aide de votre propre clé API, à partir d’une photo de la galerie si vous le souhaitez, et consulter les 20 dernières identifications enregistrées sur l’appareil.
- Configurer des rappels d’arrosage et de fertilisation, avec une heure propre à chaque plante. Android utilise des notifications locales ; la version web peut recevoir des notifications push onglet fermé ; Windows reste dans la zone de notification.
- Tester les notifications web avec le bouton « Tester les notifications ». Les rappels normaux ne sont envoyés que si un soin est dû.
- Choisir un thème clair ou sombre, la couleur principale et jusqu’à 10 photos d’arrière-plan en rotation (conservées sur l’appareil).
- Utiliser l’interface en espagnol, anglais, français, italien, espéranto ou interlingua ; la préférence est enregistrée dans le compte et sur l’appareil.
- Profiter de flocons de neige en décembre (masqués si le système demande de réduire les animations).
- Estimer la taille, puis exporter et importer des sauvegardes JSON (plantes, photos, journal, soins, mesures, boutures et santé), avec ou sans photos. Android permet de choisir où enregistrer le fichier. Un compte et une connexion sont nécessaires. L’importation ajoute des copies sans remplacer les données, dans la limite de 40 Mo.
- Continuer hors ligne avec les données locales et synchroniser les changements au retour de la connexion.

## Pour commencer

Ouvrez la [version web](https://suculentainmortal.vercel.app) ou téléchargez la dernière version pour Android ou Windows depuis les [Releases](https://github.com/ReydanFerret/SuculentaInmortal/releases/latest). Créez un compte pour synchroniser vos données entre appareils, ou choisissez « Utiliser localement sur cet appareil ».

Activez les rappels et autorisez les notifications du navigateur ou du système. L’application Windows continue d’avertir depuis la zone de notification tant qu’elle reste ouverte.

L’identification nécessite une clé personnelle [Pl@ntNet](https://my.plantnet.org/). La photo choisie est envoyée à ce service pour analyse.

Pour conserver ou transférer vos données, utilisez **Exporter la sauvegarde** et **Importer une sauvegarde** dans le panneau des plantes.
