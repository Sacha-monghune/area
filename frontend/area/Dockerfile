FROM node:20

# Définir le dossier de travail
WORKDIR /app

# Copier package.json et package-lock.json pour profiter du cache Docker
COPY package*.json ./

# Installer expo-cli globalement et les dépendances du projet
RUN npm install -g expo-cli
RUN npm install

# Copier tout le reste du projet
COPY . .

# Exposer le port web d'Expo
EXPOSE 8081

# Forcer le démarrage en web pour Docker
CMD ["npx", "expo", "start", "--web", "--tunnel"]
