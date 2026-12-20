# Projet AWS — storyboard de démonstration

**Durée cible :** 2 min 10 s  
**Format :** 16:9, capture réelle de la console AWS et des opérations testées, sous-titres français.  
**État :** scénario prêt. Aucune vidéo n’a été enregistrée. Le rapport fourni date de 2025 et contient des identifiants et secrets affichés en clair.

## Sécurité avant tout enregistrement

- Ne pas réutiliser les captures du rapport dans une vidéo ou sur le portfolio avant de les avoir expurgées.
- Le rapport montre une clé privée EC2, un mot de passe Windows, des identifiants de base de données codés en dur, des adresses IP, des identifiants de ressources et un endpoint RDS. Faire tourner les secrets encore actifs avant toute démonstration et masquer les informations d’infrastructure.
- Enregistrer uniquement avec un compte et des ressources de démonstration actuels. Masquer le nom de compte, l’identifiant de compte, les IP publiques et privées, les DNS, les endpoints, les ARN, les identifiants de ressources, les noms d’utilisateur et toute donnée client.
- Ne pas créer, supprimer, redémarrer ou modifier une ressource en direct pendant une prise sans plan de test validé.

## Séquences et narration

| Temps | Image à enregistrer | Narration |
|---|---|---|
| 0:00–0:10 | Titre « AWS Cloud Computing — étude pratique », puis vue générale expurgée. | « Ce projet explore le déploiement de ressources AWS et la connexion de services autour d’une application web. Cette vidéo distingue les étapes documentées des liaisons qui restent à valider. » |
| 0:10–0:32 | Liste EC2 de démonstration; afficher les systèmes Ubuntu et Windows sans identifiants, IP ni DNS. | « Le rapport documente des instances Linux et Windows. Des captures montrent une connexion SSH, une session distante Windows et des essais de ping entre machines. » |
| 0:32–0:45 | Afficher un résultat de ping préparé dans un environnement de test isolé, sans réseau ou adresses réels. | « Les captures d’origine montrent des réponses aux pings entre les deux machines au moment des essais. Les adresses sont masquées dans cette présentation. » |
| 0:45–1:00 | Liste S3 anonymisée et objets de démonstration sans nom de bucket ni URL publique. | « Un bucket S3 contient des fichiers du site et des images. Le rapport montre l’ouverture d’un objet; les réglages d’hébergement statique doivent encore être confirmés séparément. » |
| 1:00–1:18 | Vue RDS de démonstration avec moteur MySQL et état disponible; masquer l’endpoint, les sous-réseaux et groupes de sécurité. | « Une instance MySQL sur RDS apparaît disponible dans les captures. Cela confirme son existence à cette date, mais pas le fonctionnement de la connexion depuis Lambda. » |
| 1:18–1:38 | Afficher la configuration API Gateway → Lambda, puis le résultat d’un test dans un environnement réparé. Si la connexion échoue encore, montrer l’erreur sans secrets et la nommer comme telle. | « API Gateway possède une méthode GET configurée vers une fonction Lambda. Le rapport montre toutefois une erreur d’exécution Lambda et un essai de connexion à la base qui n’aboutit pas. Cette liaison ne doit pas être présentée comme opérationnelle tant qu’un test réussi ne le prouve pas. » |
| 1:38–1:53 | Afficher le groupe IAM anonymisé, sans utilisateurs ni politiques; montrer son état réel. | « Le groupe IAM visible dans le rapport est vide et n’a aucune autorisation attachée. La configuration des accès reste à compléter. » |
| 1:53–2:10 | Schéma simple avec lignes pleines pour les ressources constatées et pointillés pour les connexions à retester; écran final « démonstration à valider ». | « Les éléments vérifiés sont les ressources EC2, S3, RDS, Lambda et API Gateway visibles dans les captures. La communication complète entre le site, Lambda et la base reste à tester dans un environnement sécurisé. » |

## Sous-titres

Après validation d’une prise réelle, synchroniser la narration en WebVTT français. Produire une seconde piste anglaise seulement après relecture.

## Ce que le rapport permet d’affirmer

- Des captures AWS montrent des instances EC2, des allocations d’adresses Elastic, un bucket S3 contenant des objets, une instance RDS MySQL à l’état disponible, une fonction Lambda et une méthode API Gateway reliée à Lambda.
- Des captures de session et de ping documentent des essais de connexion au moment de leur réalisation.
- Le rapport ne démontre pas une invocation réussie de Lambda accédant à RDS; les captures montrent au contraire une erreur d’exécution et un essai SQL échoué.
- Le groupe IAM affiché a zéro membre et aucune autorisation attachée.
- Les captures ne suffisent pas à confirmer les règles de sécurité réseau ni la configuration d’hébergement web statique S3.
