# FROM node:lts-alpine
FROM node:latest

ENV NODE_OPTIONS=--openssl-legacy-provider
ENV NODE_SERVER_PORT=8080
ENV IQ_USER iquartic
ENV IQ_UID 1000
ENV HOME /home/${IQ_USER}

WORKDIR ${HOME}

COPY app/ ${HOME}

RUN npm install

EXPOSE 8080

ENTRYPOINT ["npm", "run", "start:app" ]



