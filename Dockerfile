FROM node:20-alpine

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000
ENV NODE_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=5000

CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0", "--port", "5000"]
