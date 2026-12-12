FROM nginx:alpine

COPY . /usr/share/nginx/html

# Default to signup.html when opening root URL
RUN cp /usr/share/nginx/html/signup.html /usr/share/nginx/html/index.html

EXPOSE 80