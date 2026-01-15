Mercedes Manager – Web Administration Dashboard

Mercedes Manager est une application web de gestion administrative développée principalement en JavaScript, permettant de gérer les utilisateurs, clients, véhicules, commandes et factures d’une concession Mercedes-Benz.

Le projet fonctionne comme une Single Page Application (SPA) et met l’accent sur la logique front-end, la gestion dynamique des données et la visualisation via des graphiques.

/ Fonctionnalités principales

/ Authentification (simulation front-end)

/ Dashboard interactif

Statistiques globales

Graphiques (bar, line, pie, doughnut, scatter)

/ Gestion CRUD complète

Utilisateurs

Clients

Véhicules

Commandes

Factures

/ Recherche dynamique dans les tableaux

/ Tri des données par colonne

/ Export des données en CSV

/ Export PDF / Impression

/ Support multilingue (FR / EN / AR – RTL)

/ Persistance des données via localStorage

/ Interface responsive avec sidebar rétractable

/ Technologies utilisées

HTML5

CSS3

JavaScript (ES6)

Chart.js (visualisation des données)

Font Awesome (icônes)

LocalStorage (simulation base de données)

/ Architecture du projet

Le projet suit une logique SPA (Single Page Application) :

HTML : structure statique de base

CSS : design et responsive

JavaScript :

Gestion de l’état global (state)

Navigation sans rechargement

CRUD dynamique

Interaction avec le DOM

Gestion des modales et événements

Génération dynamique des tableaux et formulaires

Les données sont stockées dans un objet global state et sauvegardées dans le localStorage.

/ Structure des fichiers
├── index.html
├── style.css
├── app.js
├── data.json
├── logo.jpg
└── README.md

/ Lancement du projet

Cloner le dépôt :

git clone https://github.com/votre-username/mercedes-manager.git


Ouvrir le fichier index.html dans un navigateur
(ou utiliser un serveur local pour le chargement du fichier JSON)

/ Identifiants de connexion (démo)
Utilisateur : admin
Mot de passe : admin


/ Authentification simulée côté client (non sécurisée)

/ Limitations connues

Pas de backend réel

Pas de base de données serveur

Sécurité non implémentée (projet pédagogique)

/ Améliorations possibles

Intégration d’un backend (Node.js / PHP / Laravel)

Authentification sécurisée (JWT)

Base de données (MySQL / MongoDB)

Gestion des rôles utilisateurs

API REST

Pagination des tableaux

/ Contexte académique

Ce projet a été réalisé dans un cadre pédagogique afin de démontrer la maîtrise de :

JavaScript

Manipulation du DOM

Logique CRUD

Architecture SPA

Visualisation de données

/ Auteur

Nom :Fakir Saad
    Oubrayem Saad

Formation : Informatique / Développement Web

Projet : Soutenance académique
