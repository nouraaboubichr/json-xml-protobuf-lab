# Lab : JSON vs XML vs Protobuf

Petit projet Node.js qui compare trois formats de sérialisation (JSON, XML, Protocol Buffers) sur une liste d'employés : taille des fichiers, temps d'encodage/décodage et fidélité des types.

L'objectif est de comprendre pourquoi gRPC utilise Protobuf plutôt que JSON ou XML.

## Utilisation

Lancer le script depuis la racine du projet (le fichier `employee.proto` est lu avec un chemin relatif) :

```bash
node index.js
```
<img width="1270" height="674" alt="1" src="images/Capture d'écran 2026-09-10 050915.png" />
