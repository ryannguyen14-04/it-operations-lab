FROM node:24-alpine
WORKDIR /app
COPY package.json .
RUN npm install --no-audit --no-fund
COPY portal.jsx index.html metrics.js alerts.json server.js ./
RUN ./node_modules/.bin/esbuild portal.jsx --bundle --minify --outfile=bundle.js
USER node
CMD ["node","server.js"]
