FROM node:20-alpine

# Define variables
ARG APP_NAME

# Create app directory
WORKDIR /usr/src/app

# Copy package files first for better layer caching
COPY package*.json ./

# Install app dependencies (this layer will be cached if package.json doesn't change)
RUN npm install

# Copy source code (separate layer so changes don't invalidate npm install cache)
COPY . .

# Creates a "dist" folder with the production build
RUN npm run build -- ${APP_NAME}

# Start the server using the production build
CMD [ "node", "dist/apps/${APP_NAME}/main.js" ]