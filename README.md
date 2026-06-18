# CodeAlpha E-commerce Store

A simple full-stack e-commerce web application developed as part of the CodeAlpha Full Stack Development Internship.

## Features

* User registration and login
* Product listing
* Product details page
* Shopping cart
* Remove items from cart
* Checkout form
* Cash on Delivery order processing
* Orders stored in MongoDB
* Responsive user interface

## Technologies Used

* HTML
* CSS
* JavaScript
* Bootstrap
* Node.js
* Express.js
* EJS
* MongoDB
* Mongoose

## Installation

Clone the repository:

```bash
git clone https://github.com/rohityadav200/CodeAlpha_EcommerceStore.git
```

Open the project folder:

```bash
cd CodeAlpha_EcommerceStore
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the root directory:

```env
MONGO_URI=your_mongodb_connection_string
SESSION_SECRET=your_session_secret
```

Add sample products:

```bash
npm run seed
```

Start the application:

```bash
npm run dev
```

Open in browser:

```text
http://localhost:3000
```

## Project Flow

Register → Login → View Products → Product Details → Add to Cart → Checkout → Place Order

## Repository

GitHub: https://github.com/rohityadav200/CodeAlpha_EcommerceStore

## Internship

This project was developed for the CodeAlpha Full Stack Development Internship.
