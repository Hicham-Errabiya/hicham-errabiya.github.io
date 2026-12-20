# STF Industries — storyboard de démonstration

**Durée cible :** 1 min 40 s  
**Format :** 16:9, capture d’écran réelle de l’application locale, sous-titres français.  
**État :** scénario prêt. Aucune vidéo n’a été enregistrée. Les sources ont été inspectées et les fichiers PHP ont passé `php -l`; l’application n’a pas été lancée faute de base de données et d’environnement local validés.

## Préparation de l’enregistrement

- Lancer une copie locale du projet avec une base de démonstration contenant des données fictives.
- Vérifier les parcours à l’écran avant la prise. Ne pas montrer les informations du dossier `storage`, les journaux, les comptes réels, les mots de passe, la configuration de base de données ni les sauvegardes.
- Utiliser un compte de démonstration et une adresse e-mail fictive. Ne pas envoyer de courriel réel.
- Ne pas simuler une modification de stock : le code fourni affiche la quantité et la contrôle lors d’un devis; aucun écran de mise à jour de stock n’a été identifié.
- Ne pas effectuer de paiement réel. La page présente un paiement explicitement simulé avec des valeurs fictives.

## Séquences et narration

| Temps | Image à enregistrer | Narration |
|---|---|---|
| 0:00–0:08 | Titre « STF Industries — catalogue et demandes de devis », puis page d’accueil locale. | « STF Industries est une application web de catalogue commercial et de traitement de demandes de devis, développée en PHP avec une base MySQL. » |
| 0:08–0:23 | Ouvrir le catalogue et filtrer par marque. Garder le navigateur en plein écran sans barre contenant des chemins personnels. | « Le catalogue présente des produits industriels et permet de parcourir l’offre par marque. » |
| 0:23–0:39 | Ouvrir une fiche produit, montrer les images, les attributs disponibles et l’indication de stock. | « Chaque fiche regroupe les informations du produit, ses visuels et la quantité de stock affichée. Cette version consulte le stock; elle ne montre pas d’interface de modification des quantités. » |
| 0:39–0:58 | Créer un devis avec un produit et des coordonnées fictives, puis télécharger le PDF généré. | « Un visiteur peut soumettre une demande de devis. Le serveur enregistre la demande et ses lignes, puis génère un document PDF. » |
| 0:58–1:15 | Avec un compte de démonstration, ouvrir l’espace de gestion et consulter le devis; montrer le statut et le détail sans données personnelles. | « L’espace d’administration regroupe les comptes, les devis et les demandes de contact. Le code permet de suivre le statut d’un devis et de confirmer la disponibilité. » |
| 1:15–1:29 | Brève capture de code sans fichier de configuration : requête préparée, jeton CSRF ou `password_hash`. | « L’architecture repose sur des pages PHP rendues côté serveur, PDO pour MySQL et des contrôles de formulaire visibles dans le code, dont des requêtes préparées et des jetons CSRF. » |
| 1:29–1:40 | Écran final avec les technologies et la mention « paiement de démonstration uniquement ». | « Le projet a été réalisé avec l’appui de ChatGPT. Le paiement affiché est une simulation et aucun fournisseur bancaire n’est connecté. » |

## Sous-titres

Préparer un fichier WebVTT français à partir de la narration après l’enregistrement et synchroniser les lignes au montage. Ajouter une version anglaise uniquement après validation de la traduction.

## Limites à annoncer

- L’application complète n’a pas été démarrée pendant l’audit : la base originale et un environnement local de test n’étaient pas inclus dans l’archive.
- Le dossier partagé contient des sauvegardes, des journaux et des devis PDF. Ne pas les montrer dans l’enregistrement.
- Le lien public vers le dépôt n’est pas fourni.
