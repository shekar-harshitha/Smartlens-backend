FROM node:14-alpine
COPY --from=python:3.8 / /

ENV NODE_SERVER_PORT=8080
ENV IQ_USER smartlens
ENV IQ_UID 1000
ENV HOME /home/${IQ_USER}

WORKDIR ${HOME}

COPY index.js ${HOME}
COPY package.json ${HOME}
COPY package-lock.json ${HOME}

RUN npm install

EXPOSE 8080

ENTRYPOINT ["node", "index.js"]



