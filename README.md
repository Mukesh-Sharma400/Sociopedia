# Sociopedia

A social media application built with the MERN stack.

![The feed, with posts, friends and popular posts](./thumbnail.webp)

**Live site:** https://sociopedia-tawny.vercel.app

## Features

- Posts with text and images, which can be edited, deleted and shared by link
- Likes and comments
- Friend requests, and suggestions based on mutual friends
- Private messages between friends
- Notifications for likes, comments and friend requests
- A feed of everyone's posts and one of friends' posts
- Profiles with a picture, bio and links
- Popular posts and shortcuts to message friends beside every page on desktop
- Search for people by name
- Light and dark mode, on desktop and mobile

## Built with

- **Client:** React 18, Redux Toolkit with redux-persist, React Router,
  Material UI, Formik and Yup
- **Server:** Node.js, Express, MongoDB with Mongoose, JSON Web Tokens, bcrypt,
  Multer, express-rate-limit

## Run it locally

You need Node.js 20.19 or newer and a MongoDB database.

Start the server:

```sh
cd server
npm install
cp .env.example .env   # then set MONGO_URL and JWT_SECRET
npm run seed           # optional: adds demo data to an empty database
npm run dev
```

The seed command prints an email and password to log in with. Don't run it on a
public site, since those accounts all share that password.

Start the client in a second terminal:

```sh
cd client
npm install
cp .env.example .env.local
npm start
```

The client opens at http://localhost:3000.

## Configuration

| Variable            | Used by | Purpose                                         |
| ------------------- | ------- | ----------------------------------------------- |
| `MONGO_URL`         | server  | MongoDB connection string                       |
| `JWT_SECRET`        | server  | Secret that signs login tokens                  |
| `PORT`              | server  | Port to listen on, 6001 by default              |
| `REACT_APP_API_URL` | client  | Server address, read when the client is built   |

Uploaded images are stored in `server/public/assets`, so the host needs a
persistent disk to keep them between deployments.

## Start again with sample data

`npm run reset` in `server` deletes every account, post, comment, friend request, message and notification in the database in `MONGO_URL`, then adds the demo people and posts from `server/data/index.js`. It only shows what it would delete unless you run `npm run reset -- --yes`.

Unlike `npm run seed`, the demo people get random passwords that are never shown, so nobody can log in as them on a live site.

## Author

[Mukesh Sharma](https://mukesh-sharma.vercel.app/)
