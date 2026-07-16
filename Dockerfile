FROM node:22-slim

WORKDIR /app

COPY package.json package-lock.json* .npmrc ./
RUN npm install

COPY . .

EXPOSE 5173 3001

CMD ["npm", "run", "dev"]
