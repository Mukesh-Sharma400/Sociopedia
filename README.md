# Sociopedia

A social media application built with the MERN stack. Users can sign up with a
profile picture, share posts with images, like posts, add and remove friends,
visit profiles, and switch between light and dark mode.

## Built with

- **Client:** React 18, Redux Toolkit with redux-persist, React Router,
  Material UI, Formik and Yup
- **Server:** Node.js, Express, MongoDB with Mongoose, JSON Web Tokens, bcrypt,
  Multer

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

## Author

[Mukesh Sharma](https://mukesh-sharma.vercel.app/)
