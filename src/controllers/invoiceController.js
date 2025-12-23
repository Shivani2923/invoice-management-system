// backend/src/controllers/invoiceController.js
const Invoice = require("../models/Invoice");
const InvoiceItem = require("../models/InvoiceItem");
const Product = require("../models/Product");
const createInvoice = async (req, res) => {
  try {
    const { customerId, items } = req.body;

    let subtotal = 0;
    const invoiceItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      const total = product.price * item.quantity;
      subtotal += total;

      invoiceItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
        total,
      });
    }

    const invoice = new Invoice({
      invoiceNumber: `INV-${Date.now()}`,
      customer: customerId,
      subtotal,
      tax: 0,
      totalAmount: subtotal,
      status: "PENDING",
    });

    await invoice.save();

    invoiceItems.forEach(i => (i.invoice = invoice._id));
    await InvoiceItem.insertMany(invoiceItems);

    res.status(201).json({ message: "Invoice created", invoiceId: invoice._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};
const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate("customer")
      .sort({ createdAt: -1 });

    res.status(200).json(invoices);
  } catch (error) {
    console.error("❌ Get Invoices Error:", error);
    res.status(500).json({ message: error.message });
  }
};


module.exports={createInvoice,getInvoices};