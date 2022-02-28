FROM node:14-alpine

ENV NODE_SERVER_PORT=8080
ENV IQ_USER iquartic
ENV IQ_UID 1000
ENV HOME /home/${IQ_USER}

WORKDIR ${HOME}

COPY app/ ${HOME}

RUN npm install

RUN cd server && npm install

RUN cd ..
# RUN npm install -g ts-node

EXPOSE 8080

ENTRYPOINT ["npm", "run", "start:app" ]



