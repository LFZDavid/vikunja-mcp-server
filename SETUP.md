# Configuration du Serveur MCP Vikunja

## Vue d'ensemble

Le serveur MCP Vikunja a été créé et intégré dans votre stack docker-mcp-gateway. Il permet aux agents IA d'interagir avec votre instance Vikunja via le protocole MCP.

## Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   OpenCode      │────▶│  docker-mcp-     │────▶│  vikunja-mcp-    │
│   (Agent IA)    │     │  gateway         │     │  server          │
└─────────────────┘     └──────────────────┘     └──────────────────┘
                               │                           │
                               │                           ▼
                               │                    ┌──────────────┐
                               │                    │   Vikunja    │
                               │                    │   Instance   │
                               │                    │   (Docker)   │
                               │                    └──────────────┘
                               ▼
                        ┌──────────────┐
                        │  Catalogue   │
                        │  custom.yaml │
                        └──────────────┘
```

## Fichiers créés

### 1. Serveur MCP Vikunja
- **Emplacement** : `/opt/mcp-servers/vikunja-mpc-server/`
- **Fichiers** :
  - `src/index.ts` - Code source du serveur MCP
  - `package.json` - Dépendances Node.js
  - `tsconfig.json` - Configuration TypeScript
  - `Dockerfile` - Image Docker
  - `README.md` - Documentation
  - `.env.example` - Exemple de configuration

### 2. Configuration docker-mcp-gateway
- **Catalogue** : `/home/ubuntu/.docker/mcp/catalogs/custom.yaml`
- **Registre** : `/home/ubuntu/.docker/mcp/registry.yaml`

### 3. Image Docker
- **Nom** : `vikunja-mcp-server:latest`
- **Taille** : ~51 MB

## Fonctionnement

Le serveur MCP Vikunja fonctionne selon le principe du **démarrage à la demande** :

1. **Le gateway est toujours actif** sur le port 8811
2. **Le serveur Vikunja est arrêté par défaut** (pas de conteneur actif)
3. **Démarrage automatique** : Quand un agent demande un outil Vikunja, le gateway démarre automatiquement le conteneur
4. **Arrêt automatique** : Après une période d'inactivité, le gateway arrête le conteneur

## Outils MCP disponibles

### Authentification
- `login` - S'authentifier avec nom d'utilisateur/mot de passe

### Projets
- `list_projects` - Lister tous les projets
- `get_project` - Obtenir les détails d'un projet
- `create_project` - Créer un projet
- `update_project` - Modifier un projet
- `delete_project` - Supprimer un projet

### Tâches
- `list_tasks` - Lister les tâches d'un projet
- `get_task` - Obtenir les détails d'une tâche
- `create_task` - Créer une tâche
- `update_task` - Modifier une tâche
- `delete_task` - Supprimer une tâche

### Labels
- `list_labels` - Lister les labels
- `create_label` - Créer un label

### Utilisateur
- `get_user_info` - Obtenir les informations de l'utilisateur

## Configuration

### Variables d'environnement

| Variable | Description | Valeur actuelle |
|----------|-------------|-----------------|
| `VIKUNJA_URL` | URL de l'instance Vikunja | `https://vikunja.ovh.sitez-vous.com` |
| `VIKUNJA_TOKEN` | Token API (optionnel) | À configurer |
| `MCP_TRANSPORT` | Transport MCP | `stdio` |

### Configuration du token API

Pour utiliser le serveur sans avoir à s'authentifier à chaque fois :

1. Connectez-vous à Vikunja (https://vikunja.ovh.sitez-vous.com)
2. Allez dans **Paramètres** → **API Tokens**
3. Créez un nouveau token
4. Mettez à jour le fichier `/home/ubuntu/.docker/mcp/catalogs/custom.yaml` :

```yaml
env:
  - name: VIKUNJA_URL
    value: "https://vikunja.ovh.sitez-vous.com"
  - name: VIKUNJA_TOKEN
    value: "votre-token-ici"
  - name: MCP_TRANSPORT
    value: "stdio"
```

5. Redémarrez le gateway :
```bash
docker restart docker-mcp-gateway
```

## Utilisation avec OpenCode

### Connexion au gateway

Dans OpenCode, le serveur MCP Vikunja est accessible via le docker-mcp-gateway sur le port 8811.

### Exemples d'utilisation

Une fois connecté, vous pouvez demander à l'agent :

- "Liste mes projets Vikunja"
- "Crée une tâche 'Acheter du lait' dans le projet Personnel"
- "Montre-moi les tâches en cours dans le projet Travail"
- "Marque la tâche 123 comme terminée"

## Commandes utiles

### Vérifier le statut du gateway
```bash
docker ps | grep mcp-gateway
```

### Voir les logs du gateway
```bash
docker logs docker-mcp-gateway --tail 50 -f
```

### Redémarrer le gateway (après modif config)
```bash
docker restart docker-mcp-gateway
```

### Vérifier que l'image existe
```bash
docker images vikunja-mcp-server:latest
```

### Forcer le rebuild de l'image
```bash
cd /opt/mcp-servers/vikunja-mpc-server
docker build -t vikunja-mcp-server:latest .
```

## Dépannage

### Le serveur ne démarre pas
1. Vérifiez que l'image existe : `docker images vikunja-mcp-server:latest`
2. Vérifiez les logs du gateway : `docker logs docker-mcp-gateway`
3. Vérifiez la syntaxe YAML du catalogue : `cat /home/ubuntu/.docker/mcp/catalogs/custom.yaml`

### Erreur "Server not found"
- Vérifiez que le registre est à jour : `cat /home/ubuntu/.docker/mcp/registry.yaml`
- Redémarrez le gateway : `docker restart docker-mcp-gateway`

### Erreur d'authentification
- Vérifiez que VIKUNJA_URL est correct
- Créez un token API et configurez VIKUNJA_TOKEN
- Vérifiez que l'instance Vikunja est accessible

## Sécurité

- Le serveur MCP s'exécute dans un conteneur Docker isolé
- Aucune donnée n'est stockée sur le serveur MCP (stateless)
- Les credentials sont injectés via variables d'environnement
- Le transport stdio est utilisé (pas de port exposé)
- Le gateway gère le cycle de vie (start/stop) automatiquement

## Limitations connues

- Le serveur doit être authentifié (token ou login) pour fonctionner
- Les fichiers attachés aux tâches ne sont pas encore supportés
- Les webhooks Vikunja ne sont pas implémentés

## Prochaines améliorations possibles

- [ ] Support des fichiers attachés
- [ ] Support des buckets Kanban
- [ ] Support des filtres sauvegardés
- [ ] Support des équipes et permissions
- [ ] Cache des résultats pour améliorer les performances
- [ ] Webhooks pour notifications temps réel

## Ressources

- [Documentation API Vikunja](https://vikunja.io/docs/api-documentation/)
- [GitHub Vikunja](https://github.com/go-vikunja/vikunja)
- [Documentation MCP](https://modelcontextprotocol.io/)
- [Docker MCP Gateway](https://github.com/docker/mcp-gateway)

## Support

Pour toute question ou problème, consultez :
1. Les logs du gateway : `docker logs docker-mcp-gateway`
2. Les fichiers de configuration dans `~/.docker/mcp/`
3. Le code source dans `/opt/mcp-servers/vikunja-mpc-server/`
