#  Stitch Craft
A Full-Stack Fashion Design and Custom Tailoring Platform

Stitch Craft is a modern fashion design and custom tailoring platform that connects customers with professional tailoring services. Customers can create accounts, submit custom clothing orders, save body measurements, book appointments, and track their orders through a personalised dashboard.

The platform also provides an administrative dashboard for managing customers, orders, appointments, measurements, and other business activities.

Live Application

* Frontend: https://stitch-craft.onrender.com
* Backend API: https://stitch-craft-1.onrender.com
* Backend Health Check: https://stitch-craft-1.onrender.com/api/health

## Features

Features

Customer Features

* Customer registration and secure login.
* Personalised customer dashboard.
* Custom clothing order submission.
* Upload reference images for custom designs.
* Save, view, update, and delete body measurements.
* Book tailoring appointments.
* View appointment records.
* Track custom order status.
* View portfolio and customer reviews.
* Access the measurement guide.

Admin Features

* Secure administrator authentication.
* Admin dashboard.
* Customer management.
* Custom order management.
* Appointment management.
* Measurement management.
* Portfolio management.
* Customer review management.
* Order status updates.
* Multiple administrator account support.

## Additional Features

* Responsive design for mobile, tablet, and desktop.
* Cloudinary image upload integration.
* MongoDB database integration.
* Protected customer and administrator routes.
* API integration between frontend and backend.
* Live deployment.

---

## Built With

Next.js

Frontend framework

React

User interface

TypeScript

Type-safe development

Tailwind CSS

Styling and responsive design

Node.js

Backend runtime

Express.js

REST API

MongoDB

Database

Mongoose

MongoDB object modelling

JWT

Authentication

Cloudinary

Image storage and uploads

Git & GitHub

Version control

Render

Application deployment

## Design

Stitch Craft uses an elegant Emerald Green and Cream colour palette to create a modern fashion-focused experience.

The interface is designed to be clean, responsive, and easy to navigate across different devices.

## Installation and Setup

Prerequisites

Make sure you have installed:

* Node.js
* npm
* MongoDB account or local MongoDB installation
* Git

## Deployment

The application is deployed using Render.

* The Next.js frontend is deployed as a separate Render service.
* The Express backend is deployed as another Render service.
* MongoDB Atlas provides cloud database hosting.
* Cloudinary handles image storage and delivery.

## Security

* JWT-based authentication.
* Protected customer and administrator endpoints.
* Separate customer and admin authentication middleware.
* Environment variables for sensitive credentials.
* Customer-specific data access controls.

## Project Goal

The goal of Stitch Craft is to modernise the custom tailoring experience by providing a digital platform where customers can conveniently interact with fashion designers, submit clothing requirements, manage their measurements, and book appointments.

It also helps tailoring businesses organise their operations and manage customer requests efficiently.

## Developer

Name: Quadri Ademola Adejare
Project: Stitch Craft
Category: Full-Stack Web Application
Frontend: Next.js, React, TypeScript, Tailwind CSS
Backend: Node.js, Express.js, TypeScript
Database: MongoDB

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
