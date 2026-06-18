require("dotenv").config();const Order = require("./models/Order");const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Product = require("./models/Product");
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const session = require("express-session");

const app = express();
const PORT = 3000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((error) =>
    console.error("MongoDB connection error:", error.message)
  );

// EJS setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    secret: "codealpha-secret-key",
    resave: false,
    saveUninitialized: false,
  })
);
app.use((req, res, next) => {
  if (!req.session.cart) {
    req.session.cart = [];
  }

  res.locals.cartCount = req.session.cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  next();
});
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});
app.get("/register", (req, res) => {
  res.render("register", {
    title: "Register",
    error: null,
  });
});

app.post("/register", async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.render("register", {
        title: "Register",
        error: "Passwords do not match",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.render("register", {
        title: "Register",
        error: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    req.session.user = {
      id: user._id,
      name: user.name,
      email: user.email,
    };

    res.redirect("/");
  } catch (error) {
    console.error(error);

    res.render("register", {
      title: "Register",
      error: "Unable to register",
    });
  }
});
//login and logout
app.get("/login", (req, res) => {
  res.render("login", {
    title: "Login",
    error: null,
  });
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.render("login", {
        title: "Login",
        error: "Invalid email or password",
      });
    }

    const passwordMatched = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatched) {
      return res.render("login", {
        title: "Login",
        error: "Invalid email or password",
      });
    }

    req.session.user = {
      id: user._id,
      name: user.name,
      email: user.email,
    };

    res.redirect("/");
  } catch (error) {
    console.error(error);

    res.render("login", {
      title: "Login",
      error: "Unable to login",
    });
  }
});

app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});
// Home route
app.get("/", async (req, res) => {
  try {
    const products = await Product.find();

    res.render("index", {
      title: "CodeAlpha Store",
      products,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong");
  }
});
app.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).send("Product not found");
    }

    res.render("product-details", {
      title: product.name,
      product,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong");
  }
});
app.post("/cart/add/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    const quantity = Number(req.body.quantity) || 1;

    if (!product) {
      return res.status(404).send("Product not found");
    }

    const existingItem = req.session.cart.find(
      (item) => item.productId === product._id.toString()
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      req.session.cart.push({
        productId: product._id.toString(),
        name: product.name,
        price: product.price,
        image: product.image,
        quantity,
      });
    }

    res.redirect("/cart");
  } catch (error) {
    console.error(error);
    res.status(500).send("Unable to add product to cart");
  }
});
app.get("/cart", (req, res) => {
  const cart = req.session.cart;

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  res.render("cart", {
    title: "Shopping Cart",
    cart,
    total,
  });
});
app.post("/cart/remove/:id", (req, res) => {
  req.session.cart = req.session.cart.filter(
    (item) => item.productId !== req.params.id
  );

  res.redirect("/cart");
});
//checkout
app.get("/checkout", (req, res) => {
  const cart = req.session.cart;

  if (!cart || cart.length === 0) {
    return res.redirect("/cart");
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  res.render("checkout", {
    title: "Checkout",
    total,
  });
});

app.post("/checkout", async (req, res) => {
  try {
    const cart = req.session.cart;

    if (!cart || cart.length === 0) {
      return res.redirect("/cart");
    }

    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      customerName: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      address: req.body.address,
      items: cart,
      totalAmount: total,
    });

    req.session.cart = [];

    res.redirect(`/order-success/${order._id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send("Unable to place order");
  }
});

//success route
app.get("/order-success/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).send("Order not found");
    }

    res.render("order-success", {
      title: "Order Successful",
      order,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Something went wrong");
  }
});
// Server start
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});