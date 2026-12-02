const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let products = [
    { id: 1, name: "Walkman", price: 270000, stock: 46 },
    { id: 2, name: "Radio", price: 320000, stock: 21 },
    { id: 3, name: "DVD", price: 650000, stock: 19 },
    { id: 4, name: "Wireless Speaker", price: 350000, stock: 36 },
    { id: 5, name: "True wireless stereo (TWS)", price: 375000, stock: 72 },
    { id: 6, name: "IEM", price: 270000, stock: 37 },
    { id: 7, name: "Vinyl Player", price: 8199000, stock: 36 },
];

// Data pesanan sementara
let orders = [];

// Halaman utama backend (opsional, agar tidak muncul "Cannot GET /")
app.get('/', (req, res) => {
    res.send('API Backend catStore berjalan di port 3000');
});

// Get semua produk
app.get('/api/products', (req, res) => {
    res.json(products);
});

// Get produk by id
app.get("/api/products/:id", (req, res) => {
    const product = products.find(
        (item) => item.id === Number(req.params.id)
    );
    if (!product) {
        return res.status(404).json({
            message: "Produk tidak ada"
        });
    }
    res.json(product);
});

// Create order
app.post("/api/orders", (req, res) => {
    const { customer, items } = req.body;
    if (!customer || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: "Data pesanan tidak lengkap"
        });
    }

    let total = 0;
    const orderItems = [];

    for (const item of items) {
        const product = products.find(
            (p) => p.id === Number(item.productId)
        );
        const quantity = Number(item.quantity);

        if (!product || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                message: "Produk tidak ditemukan atau jumlah barang tidak valid!"
            });
        }
        if (product.stock < quantity) {
            return res.status(400).json({
                message: `Stok ${product.name} tidak mencukupi`
            });
        }

        orderItems.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: quantity,
            subtotal: product.price * quantity
        });
        total += product.price * quantity;
    }

    // Kurangi stok setelah barang dibeli
    for (const item of orderItems) {
        const product = products.find(
            (p) => p.id === item.productId
        );
        product.stock -= item.quantity;
    }

    const newOrder = {
        id: orders.length + 1,
        customer,
        items: orderItems,
        total,
        date: new Date().toISOString()
    };

    orders.push(newOrder);

    res.status(201).json({
        message: "Order berhasil dibuat!",
        order: newOrder
    });
});

// Menampilkan semua order
app.get("/api/orders", (req, res) => {
    res.json(orders);
});

app.listen(3000, () => {
    console.log("Server berjalan di http://localhost:3000");
});
