const express = require("express");
const Property = require("../models/Property");
const { auth, permit } = require("../middleware/auth");
const router = express.Router();

// List with filters (SEARCH + PAGINATION)
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const filter = { status: "active" };

    // 🔍 Location search (city + address)
    if (req.query.location) {
      const locationRegex = new RegExp(req.query.location.trim(), "i");
      filter.$or = [{ city: locationRegex }, { address: locationRegex }];
    }

    // 🏠 Property type
    if (req.query.type) {
      filter.type = new RegExp(`^${req.query.type}$`, "i");
    }

    // 💰 Price range
    if (req.query.minPrice || req.query.maxPrice) {
      filter.rent = {};
      if (req.query.minPrice) filter.rent.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) filter.rent.$lte = Number(req.query.maxPrice);
    }

    // 🔎 Optional keyword search (admin / future use)
    if (req.query.q) {
      const q = new RegExp(req.query.q, "i");
      filter.$or = [
        { title: q },
        { description: q },
        { address: q },
        { city: q },
      ];
    }

    const total = await Property.countDocuments(filter);

    const items = await Property.find(filter)
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ isShowcased: -1, createdAt: -1 });

    res.json({
      total,
      page,
      totalPages: Math.ceil(total / limit),
      properties: items,
      items, // keep for admin compatibility
    });
  } catch (err) {
    console.error("Property search error:", err);
    res.status(500).json({ error: "Failed to fetch properties" });
  }
});

// Get one
router.get("/:id", async (req, res) => {
  try {
    const item = await Property.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    res.json({ item });
  } catch (e) {
    res.status(400).json({ error: "Invalid id" });
  }
});

// Create (owner only)
router.post("/", auth, permit("owner", "admin"), async (req, res) => {
  try {
    const body = req.body || {};
    const payload = {
      ownerId:
        req.user.role === "admin" && body.ownerId ? body.ownerId : req.user.id,
      title: body.title,
      type: body.type,
      description: body.description,
      rent: body.rent,
      bedrooms: body.bedrooms,
      gender: body.gender || "any",
      totalSeats: body.totalSeats,
  availableSeats: body.availableSeats,

      address: body.address,
      city: body.city,
      pincode: body.pincode,
      amenities: body.amenities || [],
      contactName: body.contactName,
      contactPhone: body.contactPhone,
      images: body.images || [],
    };
    const item = await Property.create(payload);
    res.status(201).json({ item });
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: "Failed to create property" });
  }
});

// Update (owner or admin)
router.patch("/:id", auth, permit("owner", "admin"), async (req, res) => {
  try {
    const item = await Property.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    if (req.user.role !== "admin" && item.ownerId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }
    Object.assign(item, req.body);
    await item.save();
    res.json({ item });
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: "Failed to update" });
  }
});

// Delete
router.delete("/:id", auth, permit("owner", "admin"), async (req, res) => {
  try {
    const item = await Property.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    if (req.user.role !== "admin" && item.ownerId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }
    await item.deleteOne();
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: "Failed to delete" });
  }
});

// Admin: approve / reject
router.patch("/:id/approve", auth, permit("admin"), async (req, res) => {
  try {
    const item = await Property.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    item.status = "active";
    await item.save();
    res.json({ item });
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: "Failed to approve" });
  }
});

router.patch("/:id/reject", auth, permit("admin"), async (req, res) => {
  try {
    const item = await Property.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    item.status = "archived";
    await item.save();
    res.json({ item });
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: "Failed to reject" });
  }
});

module.exports = router;
